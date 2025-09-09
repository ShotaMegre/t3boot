output "hyperautomation_container_registry" {
  value = azurerm_container_registry.hyperautomation
}

output "database_password" {
  value     = random_password.database_password.result
  sensitive = true
}

output "database" {
  value = azurerm_postgresql_flexible_server.hyperautomation
}
