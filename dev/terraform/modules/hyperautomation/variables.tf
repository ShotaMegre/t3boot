variable "resource_group" {
  description = "The AzureRM Resource Group to place the Hyperautomation infrastructure in."
  type = object({
    name     = string
    location = string
  })
}

variable "docker_context" {
  type = string
}

variable "dockerfile" {
  type = string
}
