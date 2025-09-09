output "hyperautomation_container_registry" {
  value     = module.hyperautomation.hyperautomation_container_registry
  sensitive = true
}

output "database_password" {
  value     = module.hyperautomation.database_password
  sensitive = true
}


output "database" {
  value     = module.hyperautomation.database
  sensitive = true
}
