locals {
  resource_group_name = var.resource_group.name
  location            = var.resource_group.location
  acr_login_server    = azurerm_container_registry.hyperautomation.login_server
  docker_triggers = {
    portal     = sha1(join("", [for f in fileset(var.docker_context, "ha-portal/**") : filesha1("${var.docker_context}/${f}")]))
    dockerfile = sha1(join("", [for f in fileset(var.docker_context, "devops/docker/portal/**") : filesha1("${var.docker_context}/${f}")]))
  }
}

resource "docker_image" "hyperautomation" {
  name     = "${local.acr_login_server}/hyperautomation:latest"
  triggers = local.docker_triggers

  build {
    context    = var.docker_context
    dockerfile = var.dockerfile
    tag        = ["${local.acr_login_server}:latest"]
  }
}

resource "docker_registry_image" "hyperautomation" {
  name     = docker_image.hyperautomation.name
  triggers = local.docker_triggers
}

resource "azurerm_log_analytics_workspace" "hyperautomation" {
  name                = "hyperautomation"
  resource_group_name = local.resource_group_name
  location            = local.location
  sku                 = "PerGB2018"
  retention_in_days   = 30
}

resource "azurerm_container_registry" "hyperautomation" {
  name                = "hyperautomation"
  resource_group_name = local.resource_group_name
  location            = local.location
  sku                 = "Standard"
  admin_enabled       = true # Temporarily enabled for Docker provider auth
}

resource "random_password" "database_password" {
  length  = 20
  special = true
}

resource "azurerm_key_vault" "hyperautomation" {
  name                        = "hyperautomation"
  location                    = local.location
  resource_group_name         = local.resource_group_name
  enabled_for_disk_encryption = true
  tenant_id                   = data.azurerm_client_config.current.tenant_id
  soft_delete_retention_days  = 7
  purge_protection_enabled    = false
  sku_name                    = "standard"

  access_policy {
    tenant_id = data.azurerm_client_config.current.tenant_id
    object_id = data.azurerm_client_config.current.object_id

    secret_permissions = [
      "Get",
      "List",
      "Set",
      "Delete",
      "Purge"
    ]
  }
}

resource "azurerm_key_vault_secret" "database_password" {
  name         = "database-password"
  value        = random_password.database_password.result
  key_vault_id = azurerm_key_vault.hyperautomation.id
}

resource "azurerm_virtual_network" "hyperautomation" {
  name                = "hyperautomation-vnet"
  location            = local.location
  resource_group_name = local.resource_group_name
  address_space       = ["10.0.0.0/16"]
}

resource "azurerm_subnet" "database" {
  name                 = "database-subnet"
  resource_group_name  = local.resource_group_name
  virtual_network_name = azurerm_virtual_network.hyperautomation.name
  address_prefixes     = ["10.0.1.0/24"]
  service_endpoints    = ["Microsoft.Storage"]

  delegation {
    name = "fs"
    service_delegation {
      name = "Microsoft.DBforPostgreSQL/flexibleServers"
      actions = [
        "Microsoft.Network/virtualNetworks/subnets/join/action",
      ]
    }
  }
}

resource "azurerm_private_dns_zone" "hyperautomation" {
  name                = "private.postgres.database.azure.com"
  resource_group_name = local.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "hyperautomation" {
  name                  = "hyperautomationVnetZone.com"
  private_dns_zone_name = azurerm_private_dns_zone.hyperautomation.name
  virtual_network_id    = azurerm_virtual_network.hyperautomation.id
  resource_group_name   = local.resource_group_name
}

resource "azurerm_postgresql_flexible_server" "hyperautomation" {
  name                          = "hyperautomation"
  resource_group_name           = local.resource_group_name
  location                      = local.location
  version                       = "16"
  delegated_subnet_id           = azurerm_subnet.database.id
  private_dns_zone_id           = azurerm_private_dns_zone.hyperautomation.id
  public_network_access_enabled = false
  administrator_login           = "postgres"
  administrator_password        = random_password.database_password.result
  storage_mb                    = 32768
  sku_name                      = "B_Standard_B1ms"
  zone                          = 3

  depends_on = [
    azurerm_private_dns_zone_virtual_network_link.hyperautomation
  ]
}

resource "azurerm_postgresql_flexible_server_database" "hyperautomation" {
  name      = "hyperautomation"
  server_id = azurerm_postgresql_flexible_server.hyperautomation.id
  collation = "en_US.utf8"
  charset   = "UTF8"
}

resource "azurerm_subnet" "containers" {
  name                 = "containers-subnet"
  resource_group_name  = local.resource_group_name
  virtual_network_name = azurerm_virtual_network.hyperautomation.name
  address_prefixes     = ["10.0.2.0/23"]
  service_endpoints    = ["Microsoft.Storage"]
}

resource "azurerm_container_app_environment" "hyperautomation" {
  name                       = "hyperautomation"
  location                   = local.location
  resource_group_name        = local.resource_group_name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.hyperautomation.id
  infrastructure_subnet_id   = azurerm_subnet.containers.id
}

resource "azurerm_key_vault_access_policy" "container_app" {
  key_vault_id = azurerm_key_vault.hyperautomation.id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = azurerm_container_app.hyperautomation.identity[0].principal_id

  secret_permissions = [
    "Get",
    "List"
  ]

  depends_on = [
    azurerm_container_app.hyperautomation
  ]
}

resource "azurerm_container_app" "hyperautomation" {
  name                         = "hyperautomation"
  container_app_environment_id = azurerm_container_app_environment.hyperautomation.id
  resource_group_name          = local.resource_group_name
  revision_mode                = "Single"

  identity {
    type = "SystemAssigned"
  }

  template {
    container {
      name   = "hyperautomation"
      image  = docker_registry_image.hyperautomation.name
      cpu    = 0.5
      memory = "1Gi"

      env {
        name  = "DB_HOST"
        value = azurerm_postgresql_flexible_server.hyperautomation.fqdn
      }
      env {
        name  = "DB_PORT"
        value = "5432"
      }
      env {
        name  = "DB_NAME"
        value = azurerm_postgresql_flexible_server_database.hyperautomation.name
      }
      env {
        name  = "DB_USER"
        value = azurerm_postgresql_flexible_server.hyperautomation.administrator_login
      }
      env {
        name        = "DB_PASSWORD"
        secret_name = "database-password"
      }

    }
  }
  secret {
    name                = "database-password"
    key_vault_secret_id = azurerm_key_vault_secret.database_password.id
    identity            = "System"
  }

  secret {
    name  = "registry-password"
    value = azurerm_container_registry.hyperautomation.admin_password
  }

  # Need to put SSL in front of this
  ingress {
    allow_insecure_connections = false
    external_enabled           = true
    target_port                = 3000
    transport                  = "auto"

    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }

  registry {
    server               = azurerm_container_registry.hyperautomation.login_server
    username             = azurerm_container_registry.hyperautomation.admin_username
    password_secret_name = "registry-password"
  }

}

