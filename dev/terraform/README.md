# Hyperautomation Terraform Infrastructure-as-Code

Code needed to deploy Hyperautomation infrastructure lives in this directory.

# Terraform

Terraform is a popular tool for creating and maintaining cloud resources based on Infrastructure-as-code files that we develop.

## Installation

These instructions were written using an Ubuntu 24.04 installation on WSL2 (Windows 11). They should generally apply to any Ubuntu installation.

### Install Azure CLI

    curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

### Install Terraform

    wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(grep -oP '(?<=UBUNTU_CODENAME=).*' /etc/os-release || lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
    sudo apt update && sudo apt install terraform

## Usage

Terraform works by keeping track of an infrastructure state. Each time terraform operates, it first updates the current state by inspecting Azure and other providers.
Then, it determines what the desired state is by reading all of the terraform code provided.
It uses these two states (current and desired) to determine what operations it needs to take to get to the desired state.
Terraform can then either create a plan file, which can be used to apply the changes later, or it can apply the changes immediately.

First, you will need to login to Azure to allow Terraform to act on your behalf.
Run the following command, and then open the provided link in your web browser to login to Azure with your HPN credentials.

    az login

After, come back to your command line and select the `Hyperautomation PAYG Subscription` and press Enter.
It may already be selected if we don't have any other Subscriptions.

Next, you will need to ask terraform to download any external code it needs to interact with providers (such as Azure or Docker).

    terraform init

This will show you the current state, and will show you any changes that Terraform thinks it needs to make.

    terraform plan

This will again show you the planned changes, but will ask if you would like to apply the changes as well.

    terraform apply
