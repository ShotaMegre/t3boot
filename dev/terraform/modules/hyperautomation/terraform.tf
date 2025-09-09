terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "=4.39.0"
    }
    docker = {
      source  = "kreuzwerker/docker"
      version = "=3.0.2"
    }
  }
}

provider "docker" {
  registry_auth {
    address  = azurerm_container_registry.hyperautomation.login_server
    username = azurerm_container_registry.hyperautomation.admin_username
    password = azurerm_container_registry.hyperautomation.admin_password
  }
}
