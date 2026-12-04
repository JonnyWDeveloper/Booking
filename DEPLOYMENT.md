# Azure App Service deployment

The GitHub Actions workflow in `.github/workflows/deploy-azure.yml` publishes the MVC app on pushes to `master` and on manual runs.

## Azure setup

1. Create an Azure App Service using the .NET 10 runtime, plus an Azure SQL database.
2. Configure the App Service settings with:
   - `ConnectionStrings__DefaultConnection`: the Azure SQL connection string.
   - `AdminPW`: a strong password for the seeded `admin@gym.se` account.
3. Ensure the App Service can connect to the Azure SQL server. The first app startup applies the checked-in EF Core migrations and seeds initial data.
4. In the GitHub repository, add Actions secrets:
   - `AZURE_WEBAPP_NAME`: the App Service name.
   - `AZURE_WEBAPP_PUBLISH_PROFILE`: the App Service publish profile XML. Download it from the App Service's overview page and store the complete file contents as the secret.
5. Push to `master` or run **Deploy to Azure App Service** from the Actions tab.

Never commit connection strings, publish profiles, or administrator passwords to the repository.
