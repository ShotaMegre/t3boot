# We strongly recommend using the required_providers block to set the
# Azure Provider source and version being used
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "=4.39.0"
    }
  }
  backend "azurerm" {
    # I think this stuff has to be hardcoded and cant rely on the values below.
    resource_group_name  = "hyperautomation"
    storage_account_name = "hyperautomation"
    container_name       = "hyperautomation-terraform-state"
    key                  = "terraform.tfstate"
    subscription_id      = "b9be5c83-1ca4-4a57-9bbc-b19a8b052ed4" # TODO - this needs to be configurable to deploy to a different subscription (dev vs prod).
  }
}

provider "azurerm" {
  subscription_id = "b9be5c83-1ca4-4a57-9bbc-b19a8b052ed4"
  features {}
}

resource "azurerm_resource_group" "hyperautomation" {
  name     = "hyperautomation"
  location = "Canada Central"
}

locals {
  resource_group_name = azurerm_resource_group.hyperautomation.name
  location            = azurerm_resource_group.hyperautomation.location
}

resource "azurerm_storage_account" "hyperautomation" {
  name                     = "hyperautomation"
  resource_group_name      = local.resource_group_name
  location                 = local.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
}

resource "azurerm_storage_container" "hyperautomation-terraform-state" {
  name                  = "hyperautomation-terraform-state"
  storage_account_id    = azurerm_storage_account.hyperautomation.id
  container_access_type = "private"
}

module "hyperautomation" {
  source         = "./modules/hyperautomation"
  resource_group = azurerm_resource_group.hyperautomation
  docker_context = "${path.cwd}/../.."
  dockerfile     = "devops/docker/portal/Dockerfile"
}
