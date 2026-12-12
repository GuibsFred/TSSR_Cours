/* TSSR.lab — base de commandes : PowerShell (lot 3 : Microsoft 365, Entra ID, Exchange Online, SharePoint, Teams, Entra Connect) */
(window.TSSR_CMD_DATA = window.TSSR_CMD_DATA || []).push(

/* ---------------- Connexions ---------------- */
{ sh:'ps', c:'Connect-MgGraph', t:'cloud', d:'Se connecter à Microsoft Graph (Entra ID, utilisateurs, groupes, licences) — module Microsoft.Graph', s:'Connect-MgGraph [-Scopes s…] [-TenantId id] [-ClientId id -CertificateThumbprint t] [-UseDeviceCode]',
  n:'Remplace Connect-MsolService (MSOnline) et Connect-AzureAD, retirés. Installation : Install-Module Microsoft.Graph -Scope CurrentUser.',
  o:[
  ['-Scopes','Autorisations demandées (consentement d’un administrateur la première fois)','Connect-MgGraph -Scopes "User.ReadWrite.All", "Group.ReadWrite.All"'],
  ['-TenantId','Tenant précis (comptes présents dans plusieurs tenants)','Connect-MgGraph -TenantId entreprise.onmicrosoft.com -Scopes "User.Read.All"'],
  ['-UseDeviceCode','Connexion par code sur un autre appareil (serveur sans navigateur)','Connect-MgGraph -UseDeviceCode -Scopes "User.Read.All"'],
  ['-ClientId -CertificateThumbprint','Script automatisé avec une application inscrite et un certificat','Connect-MgGraph -ClientId 1a2b… -TenantId entreprise.onmicrosoft.com -CertificateThumbprint 9F3C…'],
  ['-NoWelcome','Sans message d’accueil','Connect-MgGraph -Scopes "User.Read.All" -NoWelcome'],
  ['Disconnect-MgGraph','Se déconnecter','Disconnect-MgGraph']] },
{ sh:'ps', c:'Get-MgContext', t:'cloud', d:'Afficher la session Graph en cours (compte, tenant, autorisations)', s:'Get-MgContext',
  o:[['(aucun)','Qui suis-je, avec quelles autorisations ?','Get-MgContext | Select-Object Account, TenantId, Scopes']] },
{ sh:'ps', c:'Connect-ExchangeOnline', t:'messagerie', d:'Se connecter à Exchange Online — module ExchangeOnlineManagement', s:'Connect-ExchangeOnline [-UserPrincipalName upn] [-ShowBanner:$false] [-Device] [-AppId id -CertificateThumbprint t -Organization o]',
  n:'Installation : Install-Module ExchangeOnlineManagement -Scope CurrentUser.',
  o:[
  ['-UserPrincipalName','Compte d’administration','Connect-ExchangeOnline -UserPrincipalName admin01@entreprise.fr'],
  ['-ShowBanner:$false','Sans bannière','Connect-ExchangeOnline -UserPrincipalName admin01@entreprise.fr -ShowBanner:$false'],
  ['-Device','Connexion par code sur un autre appareil','Connect-ExchangeOnline -Device'],
  ['-AppId -CertificateThumbprint -Organization','Script automatisé sans compte interactif','Connect-ExchangeOnline -AppId 1a2b… -CertificateThumbprint 9F3C… -Organization entreprise.onmicrosoft.com'],
  ['Disconnect-ExchangeOnline','Fermer la session','Disconnect-ExchangeOnline -Confirm:$false']] },
{ sh:'ps', c:'Connect-IPPSSession', t:'cloud', d:'Se connecter à la conformité Purview (Security & Compliance) — module ExchangeOnlineManagement', s:'Connect-IPPSSession [-UserPrincipalName upn]',
  o:[
  ['-UserPrincipalName','Connexion','Connect-IPPSSession -UserPrincipalName admin01@entreprise.fr'],
  ['usage','Puis : stratégies de rétention, DLP, recherches de contenu','Get-RetentionCompliancePolicy']] },
{ sh:'ps', c:'Connect-SPOService', t:'cloud', d:'Se connecter à l’administration SharePoint Online', s:'Connect-SPOService -Url https://tenant-admin.sharepoint.com [-Credential c]',
  o:[
  ['-Url','Adresse du centre d’administration (suffixe -admin)','Connect-SPOService -Url https://entreprise-admin.sharepoint.com'],
  ['Disconnect-SPOService','Se déconnecter','Disconnect-SPOService']] },
{ sh:'ps', c:'Connect-MicrosoftTeams', t:'cloud', d:'Se connecter à l’administration Teams — module MicrosoftTeams', s:'Connect-MicrosoftTeams [-TenantId id] [-UseDeviceAuthentication]',
  o:[
  ['(aucun)','Connexion interactive','Connect-MicrosoftTeams'],
  ['-UseDeviceAuthentication','Par code sur un autre appareil','Connect-MicrosoftTeams -UseDeviceAuthentication'],
  ['Disconnect-MicrosoftTeams','Se déconnecter','Disconnect-MicrosoftTeams']] },

/* ---------------- Entra ID : utilisateurs, licences, groupes, rôles ---------------- */
{ sh:'ps', c:'New-MgUser', t:'cloud', d:'Créer un utilisateur dans Entra ID', s:'New-MgUser -DisplayName n -UserPrincipalName upn -MailNickname a -PasswordProfile @{…} -AccountEnabled [-UsageLocation FR] [autres attributs]',
  o:[
  ['-UserPrincipalName -MailNickname','Identifiant et alias','New-MgUser -DisplayName "Jean Martin" -UserPrincipalName jmartin@entreprise.fr -MailNickname jmartin -AccountEnabled -PasswordProfile @{Password="Bienvenue-2026!"; ForceChangePasswordNextSignIn=$true}'],
  ['-PasswordProfile','Mot de passe initial et changement obligatoire','$mdp = @{ Password = "Bienvenue-2026!"; ForceChangePasswordNextSignIn = $true }'],
  ['-UsageLocation','Pays d’utilisation, obligatoire avant d’attribuer une licence','New-MgUser … -UsageLocation FR'],
  ['-GivenName -Surname -JobTitle -Department','Attributs de profil','New-MgUser … -GivenName Jean -Surname Martin -Department Comptabilité -JobTitle Comptable'],
  ['depuis un CSV','Création en masse','Import-Csv nouveaux.csv -Delimiter ";" | ForEach-Object { New-MgUser -DisplayName $_.Nom -UserPrincipalName $_.UPN -MailNickname $_.Alias -AccountEnabled -UsageLocation FR -PasswordProfile $mdp }']] },
{ sh:'ps', c:'Get-MgUser', t:'cloud', d:'Rechercher des utilisateurs Entra ID', s:'Get-MgUser [-UserId id] [-All] [-Filter f] [-Search s] [-Property p…] [-ConsistencyLevel eventual -CountVariable v]',
  o:[
  ['-UserId','Un utilisateur (UPN ou identifiant)','Get-MgUser -UserId jmartin@entreprise.fr'],
  ['-All','Tous (sinon 100 premiers)','Get-MgUser -All | Measure-Object'],
  ['-Filter','Filtre OData','Get-MgUser -All -Filter "department eq \'Comptabilité\'"'],
  ['-Property','Attributs à récupérer (sinon seulement les principaux)','Get-MgUser -UserId jmartin@entreprise.fr -Property DisplayName, UsageLocation, AssignedLicenses, OnPremisesSyncEnabled | Format-List *'],
  ['-Search -ConsistencyLevel','Recherche textuelle (requête avancée)','Get-MgUser -Search "displayName:martin" -ConsistencyLevel eventual'],
  ['comptes synchronisés','Comptes venant de l’AD local','Get-MgUser -All -Filter "onPremisesSyncEnabled eq true" -ConsistencyLevel eventual -CountVariable n'],
  ['sans licence','Utilisateurs sans licence','Get-MgUser -All -Filter "assignedLicenses/$count eq 0" -ConsistencyLevel eventual -CountVariable n']] },
{ sh:'ps', c:'Update-MgUser', t:'cloud', d:'Modifier un utilisateur Entra ID (attributs, mot de passe, activation)', s:'Update-MgUser -UserId id [-Attribut valeur…] [-PasswordProfile @{…}] [-AccountEnabled:$false] [-PasswordPolicies p]',
  o:[
  ['attributs','Service, poste, ville','Update-MgUser -UserId jmartin@entreprise.fr -Department RH -JobTitle "Gestionnaire paie" -City Nantes'],
  ['-UsageLocation','Pays d’utilisation','Update-MgUser -UserId jmartin@entreprise.fr -UsageLocation FR'],
  ['-PasswordProfile','Réinitialiser le mot de passe','Update-MgUser -UserId jmartin@entreprise.fr -PasswordProfile @{ Password = "Temporaire-2026!"; ForceChangePasswordNextSignIn = $true }'],
  ['-AccountEnabled','Bloquer la connexion','Update-MgUser -UserId jmartin@entreprise.fr -AccountEnabled:$false'],
  ['-PasswordPolicies','Mot de passe sans expiration pour un compte','Update-MgUser -UserId svc-scan@entreprise.fr -PasswordPolicies DisablePasswordExpiration'],
  ['Remove-MgUser','Supprimer (restaurable 30 jours)','Remove-MgUser -UserId stagiaire01@entreprise.fr','!']] },
{ sh:'ps', c:'Get-MgSubscribedSku', t:'cloud', d:'Licences achetées par le tenant (SKU) et leur consommation', s:'Get-MgSubscribedSku [-SubscribedSkuId id]',
  o:[
  ['(aucun)','Licences achetées et attribuées','Get-MgSubscribedSku | Select-Object SkuPartNumber, ConsumedUnits, @{n="Achetées";e={$_.PrepaidUnits.Enabled}}'],
  ['SkuId','Récupérer l’identifiant d’une licence','(Get-MgSubscribedSku | Where-Object SkuPartNumber -eq "SPB").SkuId'],
  ['ServicePlans','Services inclus dans une licence','(Get-MgSubscribedSku | Where-Object SkuPartNumber -eq "SPB").ServicePlans | Select-Object ServicePlanName']] },
{ sh:'ps', c:'Set-MgUserLicense', t:'cloud', d:'Attribuer ou retirer des licences à un utilisateur', s:'Set-MgUserLicense -UserId id -AddLicenses @(@{SkuId=…; DisabledPlans=@()}) -RemoveLicenses @(skuId…)',
  n:'Les deux paramètres sont obligatoires : passez @() à celui qui ne sert pas. L’utilisateur doit avoir un UsageLocation.',
  o:[
  ['-AddLicenses','Attribuer','Set-MgUserLicense -UserId jmartin@entreprise.fr -AddLicenses @{SkuId = $sku.SkuId} -RemoveLicenses @()'],
  ['-RemoveLicenses','Retirer','Set-MgUserLicense -UserId jmartin@entreprise.fr -AddLicenses @() -RemoveLicenses @($sku.SkuId)'],
  ['DisabledPlans','Attribuer sans certains services','Set-MgUserLicense -UserId jmartin@entreprise.fr -AddLicenses @{SkuId = $sku.SkuId; DisabledPlans = @($planYammer)} -RemoveLicenses @()'],
  ['remplacer','Changer d’offre en une fois','Set-MgUserLicense -UserId jmartin@entreprise.fr -AddLicenses @{SkuId = $e3.SkuId} -RemoveLicenses @($bp.SkuId)'],
  ['en masse','Tous les comptables sans licence','Get-MgUser -All -Filter "department eq \'Comptabilité\'" -Property Id, AssignedLicenses | Where-Object { -not $_.AssignedLicenses } | ForEach-Object { Set-MgUserLicense -UserId $_.Id -AddLicenses @{SkuId = $sku.SkuId} -RemoveLicenses @() }']] },
{ sh:'ps', c:'New-MgGroup', t:'cloud', d:'Créer un groupe Entra ID (sécurité ou Microsoft 365)', s:'New-MgGroup -DisplayName n -MailNickname a -MailEnabled:$b -SecurityEnabled:$b [-GroupTypes "Unified"] [-MembershipRule r -MembershipRuleProcessingState On]',
  o:[
  ['groupe de sécurité','Pour donner des droits ou des licences','New-MgGroup -DisplayName "GG_Compta" -MailNickname gg-compta -MailEnabled:$false -SecurityEnabled'],
  ['-GroupTypes Unified','Groupe Microsoft 365 (boîte, site, Planner)','New-MgGroup -DisplayName "Projet Migration" -MailNickname projet-migration -MailEnabled -SecurityEnabled:$false -GroupTypes "Unified"'],
  ['-MembershipRule','Groupe dynamique (Entra ID P1)','New-MgGroup -DisplayName "Tous Nantes" -MailNickname tous-nantes -MailEnabled:$false -SecurityEnabled -GroupTypes "DynamicMembership" -MembershipRule \'(user.city -eq "Nantes")\' -MembershipRuleProcessingState On'],
  ['New-MgGroupMember','Ajouter un membre','New-MgGroupMember -GroupId $g.Id -DirectoryObjectId (Get-MgUser -UserId jmartin@entreprise.fr).Id'],
  ['Get-MgGroup','Rechercher','Get-MgGroup -Filter "displayName eq \'GG_Compta\'"']] },
{ sh:'ps', c:'Get-MgDirectoryRole', t:'cloud', d:'Rôles d’administration Entra ID activés dans le tenant', s:'Get-MgDirectoryRole [-Filter f]',
  o:[
  ['(aucun)','Rôles actifs','Get-MgDirectoryRole | Select-Object DisplayName, Id'],
  ['-Filter','Un rôle','Get-MgDirectoryRole -Filter "displayName eq \'Global Administrator\'"'],
  ['Get-MgDirectoryRoleTemplate','Tous les rôles possibles','Get-MgDirectoryRoleTemplate | Select-Object DisplayName']] },
{ sh:'ps', c:'Get-MgDirectoryRoleMember', t:'cloud', d:'Membres d’un rôle d’administration', s:'Get-MgDirectoryRoleMember -DirectoryRoleId id',
  o:[
  ['-DirectoryRoleId','Qui est administrateur général ?','Get-MgDirectoryRoleMember -DirectoryRoleId $r.Id | ForEach-Object { $_.AdditionalProperties.userPrincipalName }'],
  ['New-MgDirectoryRoleMemberByRef','Ajouter un membre à un rôle','New-MgDirectoryRoleMemberByRef -DirectoryRoleId $r.Id -OdataId "https://graph.microsoft.com/v1.0/directoryObjects/$($u.Id)"']] },
{ sh:'ps', c:'Get-MgDomain', t:'cloud', d:'Domaines du tenant et leurs paramètres', s:'Get-MgDomain [-DomainId domaine]',
  o:[
  ['(aucun)','Domaines, vérification, domaine par défaut','Get-MgDomain | Select-Object Id, IsVerified, IsDefault, AuthenticationType'],
  ['-DomainId','Un domaine','Get-MgDomain -DomainId entreprise.fr | Select-Object Id, PasswordValidityPeriodInDays'],
  ['Get-MgDomainVerificationDnsRecord','Enregistrement TXT de vérification attendu','Get-MgDomainVerificationDnsRecord -DomainId entreprise.fr']] },
{ sh:'ps', c:'Update-MgDomain', t:'cloud', d:'Modifier un domaine (expiration des mots de passe, domaine par défaut)', s:'Update-MgDomain -DomainId domaine [-PasswordValidityPeriodInDays n] [-PasswordNotificationWindowInDays n] [-IsDefault]',
  o:[
  ['-PasswordValidityPeriodInDays','Durée de validité ; 2147483647 = jamais','Update-MgDomain -DomainId entreprise.fr -PasswordValidityPeriodInDays 2147483647'],
  ['-PasswordNotificationWindowInDays','Prévenir n jours avant l’expiration','Update-MgDomain -DomainId entreprise.fr -PasswordNotificationWindowInDays 14'],
  ['-IsDefault','Domaine par défaut des nouveaux comptes','Update-MgDomain -DomainId entreprise.fr -IsDefault']] },
{ sh:'ps', c:'Get-MgDirectorySetting', t:'cloud', d:'Paramètres d’annuaire du tenant (création de groupes, nommage, invités)', s:'Get-MgDirectorySetting [-DirectorySettingId id]',
  o:[['(aucun)','Paramètres des groupes Microsoft 365','(Get-MgDirectorySetting | Where-Object DisplayName -eq "Group.Unified").Values']] },
{ sh:'ps', c:'New-MgDirectorySetting', t:'cloud', d:'Créer un paramètre d’annuaire à partir d’un modèle (Group.Unified…)', s:'New-MgDirectorySetting -TemplateId id -Values @(@{Name=…; Value=…}…)',
  o:[
  ['Group.Unified','Réserver la création des groupes M365 à un groupe','$tpl = Get-MgDirectorySettingTemplate | Where-Object DisplayName -eq "Group.Unified"\n$val = $tpl.Values | ForEach-Object { @{ Name = $_.Name; Value = $_.DefaultValue } }\n($val | Where-Object Name -eq "EnableGroupCreation").Value = "false"\n($val | Where-Object Name -eq "GroupCreationAllowedGroupId").Value = $grp.Id\nNew-MgDirectorySetting -TemplateId $tpl.Id -Values $val'],
  ['PrefixSuffixNamingRequirement','Imposer un préfixe aux groupes','($val | Where-Object Name -eq "PrefixSuffixNamingRequirement").Value = "EQ-[GroupName]"'],
  ['Update-MgDirectorySetting','Modifier un paramètre existant','Update-MgDirectorySetting -DirectorySettingId $s.Id -Values $val']] },

/* ---------------- Exchange Online ---------------- */
{ sh:'ps', c:'Get-Mailbox', t:'messagerie', d:'Afficher des boîtes aux lettres Exchange', s:'Get-Mailbox [-Identity id] [-ResultSize Unlimited] [-RecipientTypeDetails t] [-Filter f] [-SoftDeletedMailbox]',
  o:[
  ['-Identity','Une boîte','Get-Mailbox jmartin@entreprise.fr | Format-List DisplayName, PrimarySmtpAddress, EmailAddresses'],
  ['-ResultSize Unlimited','Toutes les boîtes (sinon 1 000)','Get-Mailbox -ResultSize Unlimited | Measure-Object'],
  ['-RecipientTypeDetails','Par type : UserMailbox, SharedMailbox, RoomMailbox, EquipmentMailbox','Get-Mailbox -RecipientTypeDetails SharedMailbox'],
  ['-Filter','Filtre OPATH','Get-Mailbox -Filter "ForwardingSmtpAddress -ne $null" | Select-Object DisplayName, ForwardingSmtpAddress'],
  ['-SoftDeletedMailbox','Boîtes supprimées encore récupérables','Get-Mailbox -SoftDeletedMailbox | Select-Object DisplayName, WhenSoftDeleted'],
  ['| fl *quota*','Quotas d’une boîte','Get-Mailbox jmartin@entreprise.fr | Format-List *Quota*'],
  ['Get-EXOMailbox','Version optimisée pour les gros volumes','Get-EXOMailbox -ResultSize Unlimited -Properties ArchiveStatus'],
  ['Get-MailboxStatistics','Taille et dernière connexion','Get-MailboxStatistics jmartin@entreprise.fr | Select-Object TotalItemSize, ItemCount, LastLogonTime']] },
{ sh:'ps', c:'Set-Mailbox', t:'messagerie', d:'Modifier une boîte aux lettres (quotas, rétention, transfert, adresses, type)', s:'Set-Mailbox -Identity id [-IssueWarningQuota q] [-ProhibitSendQuota q] [-ProhibitSendReceiveQuota q] [-RetainDeletedItemsFor j] [-ForwardingSmtpAddress a] [-Type t] …',
  o:[
  ['#Quotas et rétention'],
  ['-IssueWarningQuota / -ProhibitSendQuota / -ProhibitSendReceiveQuota','Paliers d’avertissement, d’interdiction d’envoi, puis de réception','Set-Mailbox jmartin@entreprise.fr -IssueWarningQuota 45GB -ProhibitSendQuota 48GB -ProhibitSendReceiveQuota 50GB'],
  ['-RetainDeletedItemsFor','Rétention des éléments supprimés (jours, 30 max)','Set-Mailbox jmartin@entreprise.fr -RetainDeletedItemsFor 30'],
  ['-LitigationHoldEnabled','Conservation pour litige','Set-Mailbox jmartin@entreprise.fr -LitigationHoldEnabled $true -LitigationHoldDuration 2555'],
  ['#Remise et délégation'],
  ['-ForwardingSmtpAddress','Transférer vers une autre adresse','Set-Mailbox jmartin@entreprise.fr -ForwardingSmtpAddress pdurand@entreprise.fr -DeliverToMailboxAndForward $true'],
  ['-GrantSendOnBehalfTo','Autoriser « envoyer de la part de »','Set-Mailbox support@entreprise.fr -GrantSendOnBehalfTo jmartin@entreprise.fr'],
  ['-MessageCopyForSentAsEnabled','Copie des envois dans la boîte partagée','Set-Mailbox support@entreprise.fr -MessageCopyForSentAsEnabled $true'],
  ['#Adresses et type'],
  ['-EmailAddresses','Ajouter un alias (comptes cloud uniquement)','Set-Mailbox jmartin@entreprise.fr -EmailAddresses @{Add="jean.martin@entreprise.fr"}'],
  ['-Type','Convertir en boîte partagée (départ d’un salarié)','Set-Mailbox jmartin@entreprise.fr -Type Shared'],
  ['-HiddenFromAddressListsEnabled','Masquer du carnet d’adresses','Set-Mailbox ancien@entreprise.fr -HiddenFromAddressListsEnabled $true']] },
{ sh:'ps', c:'New-Mailbox', t:'messagerie', d:'Créer une boîte partagée, de salle ou d’équipement', s:'New-Mailbox -Shared | -Room | -Equipment -Name n [-Alias a] [-PrimarySmtpAddress a] [-DisplayName d]',
  o:[
  ['-Shared','Boîte partagée (sans licence jusqu’à 50 Go)','New-Mailbox -Shared -Name "Support" -Alias support -PrimarySmtpAddress support@entreprise.fr'],
  ['-Room','Salle de réunion','New-Mailbox -Room -Name "Salle Loire" -Alias salle-loire'],
  ['-Equipment','Équipement réservable','New-Mailbox -Equipment -Name "Vidéoprojecteur 1" -Alias videoproj1'],
  ['Set-CalendarProcessing','Acceptation automatique des réservations','Set-CalendarProcessing salle-loire -AutomateProcessing AutoAccept -AllowConflicts $false']] },
{ sh:'ps', c:'Enable-Mailbox', t:'messagerie', d:'Activer l’archive en ligne d’une boîte', s:'Enable-Mailbox -Identity id -Archive [-AutoExpandingArchive]',
  o:[
  ['-Archive','Activer l’archive','Enable-Mailbox jmartin@entreprise.fr -Archive'],
  ['-AutoExpandingArchive','Archive à extension automatique (jusqu’à 1,5 To)','Enable-Mailbox jmartin@entreprise.fr -AutoExpandingArchive'],
  ['Disable-Mailbox -Archive','Désactiver l’archive','Disable-Mailbox jmartin@entreprise.fr -Archive','!']] },
{ sh:'ps', c:'Set-CASMailbox', t:'messagerie', d:'Protocoles d’accès d’une boîte (POP, IMAP, OWA, ActiveSync, SMTP authentifié)', s:'Set-CASMailbox -Identity id [-PopEnabled b] [-ImapEnabled b] [-OWAEnabled b] [-ActiveSyncEnabled b] [-SmtpClientAuthenticationDisabled b]',
  o:[
  ['-PopEnabled / -ImapEnabled','Couper POP et IMAP','Set-CASMailbox jmartin@entreprise.fr -PopEnabled $false -ImapEnabled $false'],
  ['-OWAEnabled','Outlook sur le web','Set-CASMailbox kiosque@entreprise.fr -OWAEnabled $true'],
  ['-ActiveSyncEnabled','Synchronisation des mobiles','Set-CASMailbox jmartin@entreprise.fr -ActiveSyncEnabled $false'],
  ['-SmtpClientAuthenticationDisabled','Autoriser l’envoi SMTP authentifié (copieur)','Set-CASMailbox scan@entreprise.fr -SmtpClientAuthenticationDisabled $false'],
  ['Get-CASMailbox','Vérifier','Get-CASMailbox jmartin@entreprise.fr | Format-List PopEnabled, ImapEnabled, OWAEnabled, ActiveSyncEnabled'],
  ['en masse','Couper POP et IMAP partout','Get-CASMailbox -ResultSize Unlimited | Set-CASMailbox -PopEnabled $false -ImapEnabled $false']] },
{ sh:'ps', c:'Add-MailboxPermission', t:'messagerie', d:'Donner l’accès total (lecture) à une boîte', s:'Add-MailboxPermission -Identity boîte -User u -AccessRights FullAccess [-InheritanceType All] [-AutoMapping $b]',
  o:[
  ['-AccessRights FullAccess','Accès total','Add-MailboxPermission -Identity support@entreprise.fr -User jmartin@entreprise.fr -AccessRights FullAccess -InheritanceType All'],
  ['-AutoMapping $false','Ne pas ajouter automatiquement la boîte dans Outlook','Add-MailboxPermission -Identity direction@entreprise.fr -User assistante@entreprise.fr -AccessRights FullAccess -AutoMapping $false'],
  ['Get-MailboxPermission','Qui a accès ?','Get-MailboxPermission support@entreprise.fr | Where-Object { $_.User -notlike "NT AUTHORITY*" }'],
  ['Remove-MailboxPermission','Retirer l’accès','Remove-MailboxPermission -Identity support@entreprise.fr -User jmartin@entreprise.fr -AccessRights FullAccess -Confirm:$false']] },
{ sh:'ps', c:'Add-RecipientPermission', t:'messagerie', d:'Autoriser à « envoyer en tant que » un destinataire (Exchange Online)', s:'Add-RecipientPermission -Identity boîte -Trustee u -AccessRights SendAs',
  o:[
  ['-AccessRights SendAs','Envoyer en tant que la boîte partagée','Add-RecipientPermission -Identity support@entreprise.fr -Trustee jmartin@entreprise.fr -AccessRights SendAs -Confirm:$false'],
  ['Get-RecipientPermission','Vérifier','Get-RecipientPermission support@entreprise.fr'],
  ['Remove-RecipientPermission','Retirer','Remove-RecipientPermission -Identity support@entreprise.fr -Trustee jmartin@entreprise.fr -AccessRights SendAs -Confirm:$false']] },
{ sh:'ps', c:'New-DistributionGroup', t:'messagerie', d:'Créer une liste de distribution ou un groupe de sécurité à extension messagerie', s:'New-DistributionGroup -Name n [-Alias a] [-PrimarySmtpAddress a] [-Members m…] [-Type Distribution|Security] [-ManagedBy u]',
  o:[
  ['-Members','Avec des membres','New-DistributionGroup -Name "Direction" -Alias direction -PrimarySmtpAddress direction@entreprise.fr -Members jmartin@entreprise.fr, user01@entreprise.fr'],
  ['-Type Security','Groupe de sécurité à extension messagerie','New-DistributionGroup -Name "Compta-Securite" -Type Security -Alias compta-sec'],
  ['-ManagedBy','Propriétaire qui gère les membres','New-DistributionGroup -Name "Commerciaux" -ManagedBy jmartin@entreprise.fr'],
  ['Add-DistributionGroupMember','Ajouter un membre','Add-DistributionGroupMember -Identity direction -Member pdurand@entreprise.fr'],
  ['Set-DistributionGroup','Accepter le courrier de l’extérieur','Set-DistributionGroup contact -RequireSenderAuthenticationEnabled $false']] },
{ sh:'ps', c:'New-DynamicDistributionGroup', t:'messagerie', d:'Créer une liste de distribution dont les membres sont calculés par filtre', s:'New-DynamicDistributionGroup -Name n [-Alias a] -RecipientFilter f | -IncludedRecipients t -ConditionalDepartment d',
  o:[
  ['-RecipientFilter','Filtre OPATH','New-DynamicDistributionGroup -Name "Tout Nantes" -Alias tout-nantes -RecipientFilter "(RecipientType -eq \'UserMailbox\') -and (Office -eq \'Nantes\')"'],
  ['-IncludedRecipients -ConditionalDepartment','Filtre prédéfini simple','New-DynamicDistributionGroup -Name "Service RH" -IncludedRecipients MailboxUsers -ConditionalDepartment RH']] },
{ sh:'ps', c:'Get-DynamicDistributionGroupMember', t:'messagerie', d:'Membres calculés d’une liste dynamique (Exchange Online)', s:'Get-DynamicDistributionGroupMember -Identity groupe',
  o:[['-Identity','Qui recevra le message ?','Get-DynamicDistributionGroupMember "Tout Nantes" | Select-Object Name, PrimarySmtpAddress']] },
{ sh:'ps', c:'Get-MessageTraceV2', t:'messagerie', d:'Suivi des messages Exchange Online (remplace Get-MessageTrace)', s:'Get-MessageTraceV2 [-SenderAddress a] [-RecipientAddress a] [-StartDate d -EndDate d] [-Status s] [-Subject s]',
  n:'Historique de 90 jours, par tranches de 10 jours au plus par requête.',
  o:[
  ['-RecipientAddress','Messages reçus par un utilisateur','Get-MessageTraceV2 -RecipientAddress jmartin@entreprise.fr -StartDate (Get-Date).AddDays(-2) -EndDate (Get-Date)'],
  ['-SenderAddress','Messages envoyés par une adresse','Get-MessageTraceV2 -SenderAddress client@partenaire.fr -StartDate (Get-Date).AddDays(-7) -EndDate (Get-Date)'],
  ['-Status','Seulement les échecs ou la quarantaine','Get-MessageTraceV2 -RecipientAddress jmartin@entreprise.fr -Status Failed, Quarantined -StartDate (Get-Date).AddDays(-5) -EndDate (Get-Date)'],
  ['Get-MessageTraceDetailV2','Détail des étapes d’un message','Get-MessageTraceV2 -MessageId "<id@partenaire.fr>" | Get-MessageTraceDetailV2']] },
{ sh:'ps', c:'New-TransportRule', t:'messagerie', d:'Créer une règle de flux de messagerie (transport)', s:'New-TransportRule -Name n [conditions] [actions] [exceptions] [-Priority n] [-Mode Enforce|Audit|AuditAndNotify]',
  o:[
  ['-FromScope -SentToScope','Messages externes vers internes','New-TransportRule -Name "Avertissement externe" -FromScope NotInOrganization -SentToScope InOrganization -PrependSubject "[EXTERNE] "'],
  ['-ApplyHtmlDisclaimerText','Ajouter un bandeau ou une mention légale','New-TransportRule -Name "Mention légale" -FromScope InOrganization -SentToScope NotInOrganization -ApplyHtmlDisclaimerLocation Append -ApplyHtmlDisclaimerText "<p>Ce message est confidentiel.</p>"'],
  ['-AttachmentExtensionMatchesWords -RejectMessageReasonText','Bloquer des pièces jointes','New-TransportRule -Name "Bloquer exe" -AttachmentExtensionMatchesWords exe, js, iso -RejectMessageReasonText "Type de fichier interdit"'],
  ['-SubjectOrBodyMatchesPatterns','Expression régulière (IBAN, téléphone)','New-TransportRule -Name "Copie IBAN" -SubjectOrBodyMatchesPatterns "FR\\d{2}( ?\\d{4}){5}" -BlindCopyTo conformite@entreprise.fr'],
  ['-ModerateMessageByUser','Soumettre à approbation','New-TransportRule -Name "Validation direction" -SentTo direction@entreprise.fr -ModerateMessageByUser assistante@entreprise.fr'],
  ['-Mode','Tester sans appliquer','New-TransportRule -Name "Test" -SentToScope NotInOrganization -PrependSubject "[TEST] " -Mode Audit'],
  ['-Priority','Ordre (0 = première)','Set-TransportRule "Bloquer exe" -Priority 0'],
  ['-ExceptIfFrom','Exception','New-TransportRule … -ExceptIfFrom direction@entreprise.fr']] },
{ sh:'ps', c:'Get-TransportRule', t:'messagerie', d:'Lister les règles de flux de messagerie', s:'Get-TransportRule [-Identity n]',
  o:[
  ['(aucun)','Règles et priorité','Get-TransportRule | Select-Object Name, Priority, State, Mode'],
  ['Disable-TransportRule','Désactiver','Disable-TransportRule "Test" -Confirm:$false'],
  ['Remove-TransportRule','Supprimer','Remove-TransportRule "Test" -Confirm:$false','!']] },
{ sh:'ps', c:'Add-RoleGroupMember', t:'messagerie', d:'Ajouter un membre à un groupe de rôles Exchange (délégation RBAC)', s:'Add-RoleGroupMember -Identity groupe -Member u',
  o:[
  ['-Member','Technicien dans le groupe Help Desk','Add-RoleGroupMember "Help Desk" -Member tech01@entreprise.fr'],
  ['Get-RoleGroup','Groupes de rôles existants','Get-RoleGroup | Select-Object Name, Description'],
  ['New-RoleGroup -Roles','Créer un groupe de rôles personnalisé','New-RoleGroup -Name "Support Messagerie" -Roles "Mail Recipients", "Message Tracking" -Members tech01@entreprise.fr'],
  ['Remove-RoleGroupMember','Retirer','Remove-RoleGroupMember "Help Desk" -Member tech01@entreprise.fr -Confirm:$false']] },
{ sh:'ps', c:'Get-DkimSigningConfig', t:'messagerie', d:'Configuration DKIM d’un domaine (CNAME à publier, état)', s:'Get-DkimSigningConfig [-Identity domaine]',
  o:[['-Identity','CNAME attendus et activation','Get-DkimSigningConfig -Identity entreprise.fr | Format-List Selector1CNAME, Selector2CNAME, Enabled, Status']] },
{ sh:'ps', c:'New-DkimSigningConfig', t:'messagerie', d:'Créer la configuration DKIM d’un domaine personnalisé', s:'New-DkimSigningConfig -DomainName domaine -Enabled $b [-KeySize 2048]',
  o:[
  ['-DomainName -Enabled','Créer et activer','New-DkimSigningConfig -DomainName entreprise.fr -Enabled $true'],
  ['-KeySize','Taille de clé','New-DkimSigningConfig -DomainName entreprise.fr -KeySize 2048 -Enabled $false']] },
{ sh:'ps', c:'Set-DkimSigningConfig', t:'messagerie', d:'Activer, désactiver ou renouveler la signature DKIM', s:'Set-DkimSigningConfig -Identity domaine [-Enabled $b]',
  o:[
  ['-Enabled','Activer après publication des CNAME','Set-DkimSigningConfig -Identity entreprise.fr -Enabled $true'],
  ['Rotate-DkimSigningConfig','Renouveler la clé','Rotate-DkimSigningConfig -Identity entreprise.fr -KeySize 2048']] },
{ sh:'ps', c:'Get-HostedContentFilterPolicy', t:'messagerie', d:'Stratégies antispam du courrier entrant (EOP)', s:'Get-HostedContentFilterPolicy [-Identity n]',
  o:[['-Identity','Réglages de la stratégie par défaut','Get-HostedContentFilterPolicy Default | Format-List SpamAction, HighConfidenceSpamAction, PhishSpamAction, BlockedSenderDomains, AllowedSenders']] },
{ sh:'ps', c:'Set-HostedContentFilterPolicy', t:'messagerie', d:'Modifier une stratégie antispam (actions, expéditeurs autorisés ou bloqués)', s:'Set-HostedContentFilterPolicy -Identity n [-SpamAction a] [-BlockedSenderDomains @{Add=…}] [-AllowedSenders @{Add=…}] …',
  o:[
  ['-BlockedSenderDomains','Bloquer un domaine','Set-HostedContentFilterPolicy Default -BlockedSenderDomains @{Add="promo-spam.example"}'],
  ['-AllowedSenders','Autoriser un expéditeur précis','Set-HostedContentFilterPolicy Default -AllowedSenders @{Add="factures@partenaire.fr"}'],
  ['-SpamAction / -HighConfidenceSpamAction','Action : MoveToJmf, Quarantine, Delete','Set-HostedContentFilterPolicy Default -SpamAction MoveToJmf -HighConfidenceSpamAction Quarantine'],
  ['-QuarantineRetentionPeriod','Durée de quarantaine (jours)','Set-HostedContentFilterPolicy Default -QuarantineRetentionPeriod 30']] },
{ sh:'ps', c:'Get-QuarantineMessage', t:'messagerie', d:'Messages en quarantaine', s:'Get-QuarantineMessage [-RecipientAddress a] [-SenderAddress a] [-Type Spam|Phish|Malware…] [-StartReceivedDate d]',
  o:[
  ['-RecipientAddress','Pour un destinataire','Get-QuarantineMessage -RecipientAddress jmartin@entreprise.fr | Select-Object ReceivedTime, SenderAddress, Subject, Type, Identity'],
  ['-Type','Par motif','Get-QuarantineMessage -Type HighConfPhish'],
  ['-SenderAddress','D’un expéditeur','Get-QuarantineMessage -SenderAddress client@partenaire.fr']] },
{ sh:'ps', c:'Release-QuarantineMessage', t:'messagerie', d:'Libérer un message de la quarantaine', s:'Release-QuarantineMessage -Identity id [-ReleaseToAll | -User u] [-AllowSender]',
  o:[
  ['-ReleaseToAll','À tous ses destinataires','Release-QuarantineMessage -Identity $m.Identity -ReleaseToAll'],
  ['-User','À un seul destinataire','Release-QuarantineMessage -Identity $m.Identity -User jmartin@entreprise.fr'],
  ['-AllowSender','Et autoriser l’expéditeur à l’avenir','Release-QuarantineMessage -Identity $m.Identity -ReleaseToAll -AllowSender'],
  ['Delete-QuarantineMessage','Supprimer','Delete-QuarantineMessage -Identity $m.Identity','!']] },
{ sh:'ps', c:'Search-UnifiedAuditLog', t:'cloud', d:'Rechercher dans le journal d’audit Microsoft 365', s:'Search-UnifiedAuditLog -StartDate d -EndDate d [-UserIds u] [-Operations o] [-RecordType t] [-ResultSize n]',
  o:[
  ['-UserIds','Actions d’un utilisateur','Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-7) -EndDate (Get-Date) -UserIds jmartin@entreprise.fr'],
  ['-Operations','Opérations précises (connexion, suppression de fichier, règle de boîte)','Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-30) -EndDate (Get-Date) -Operations New-InboxRule, Set-InboxRule'],
  ['-RecordType','Par service','Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-1) -EndDate (Get-Date) -RecordType SharePointFileOperation -ResultSize 500'],
  ['AuditData','Détail JSON d’un événement','(Search-UnifiedAuditLog … | Select-Object -First 1).AuditData | ConvertFrom-Json']] },

/* ---------------- SharePoint et Teams ---------------- */
{ sh:'ps', c:'Get-SPOSite', t:'cloud', d:'Lister les sites SharePoint Online', s:'Get-SPOSite [-Identity url] [-Limit All] [-IncludePersonalSite $true] [-Filter f]',
  o:[
  ['-Limit All','Tous les sites','Get-SPOSite -Limit All | Select-Object Url, Owner, StorageUsageCurrent, SharingCapability'],
  ['-Identity','Un site','Get-SPOSite https://entreprise.sharepoint.com/sites/Compta | Format-List *'],
  ['-IncludePersonalSite','Avec les OneDrive','Get-SPOSite -IncludePersonalSite $true -Limit All -Filter "Url -like \'-my.sharepoint.com/personal/\'"']] },
{ sh:'ps', c:'New-SPOSite', t:'cloud', d:'Créer un site SharePoint Online', s:'New-SPOSite -Url url -Owner upn -StorageQuota Mo -Title t [-Template modèle]',
  o:[
  ['-Template STS#3','Site d’équipe moderne (sans groupe M365)','New-SPOSite -Url https://entreprise.sharepoint.com/sites/Compta -Owner admin01@entreprise.fr -StorageQuota 102400 -Title "Comptabilité" -Template STS#3'],
  ['-Template SITEPAGEPUBLISHING#0','Site de communication (intranet)','New-SPOSite -Url https://entreprise.sharepoint.com/sites/Intranet -Owner admin01@entreprise.fr -StorageQuota 51200 -Title "Intranet" -Template SITEPAGEPUBLISHING#0'],
  ['Remove-SPOSite','Supprimer (corbeille 93 jours)','Remove-SPOSite https://entreprise.sharepoint.com/sites/Ancien','!']] },
{ sh:'ps', c:'Set-SPOSite', t:'cloud', d:'Modifier un site SharePoint (partage, quota, propriétaire, verrouillage)', s:'Set-SPOSite -Identity url [-SharingCapability c] [-StorageQuota Mo] [-Owner upn] [-LockState s]',
  o:[
  ['-SharingCapability','Partage externe du site (Disabled, ExistingExternalUserSharingOnly, ExternalUserSharingOnly, ExternalUserAndGuestSharing)','Set-SPOSite https://entreprise.sharepoint.com/sites/RH -SharingCapability Disabled'],
  ['-StorageQuota','Quota en Mo','Set-SPOSite https://entreprise.sharepoint.com/sites/Compta -StorageQuota 204800'],
  ['-LockState','Lecture seule ou accès bloqué','Set-SPOSite https://entreprise.sharepoint.com/sites/Ancien -LockState ReadOnly'],
  ['Set-SPOUser -IsSiteCollectionAdmin','Ajouter un administrateur de site','Set-SPOUser -Site https://entreprise.sharepoint.com/sites/Compta -LoginName jmartin@entreprise.fr -IsSiteCollectionAdmin $true']] },
{ sh:'ps', c:'Set-SPOTenant', t:'cloud', d:'Paramètres SharePoint et OneDrive de toute l’organisation', s:'Set-SPOTenant [-SharingCapability c] [-DefaultSharingLinkType t] [-RequireAnonymousLinksExpireInDays n] [-OneDriveStorageQuota Mo] …',
  o:[
  ['-SharingCapability','Partage externe maximal de l’organisation','Set-SPOTenant -SharingCapability ExistingExternalUserSharingOnly'],
  ['-DefaultSharingLinkType','Lien proposé par défaut : Direct (personnes précises), Internal, AnonymousAccess','Set-SPOTenant -DefaultSharingLinkType Direct'],
  ['-RequireAnonymousLinksExpireInDays','Expiration des liens anonymes','Set-SPOTenant -RequireAnonymousLinksExpireInDays 30'],
  ['-SharingDomainRestrictionMode','Domaines autorisés pour le partage','Set-SPOTenant -SharingDomainRestrictionMode AllowList -SharingAllowedDomainList "partenaire.fr"'],
  ['-OneDriveStorageQuota','Quota OneDrive par défaut (Mo)','Set-SPOTenant -OneDriveStorageQuota 1048576'],
  ['-OrphanedPersonalSitesRetentionPeriod','Conservation des OneDrive des comptes supprimés (jours)','Set-SPOTenant -OrphanedPersonalSitesRetentionPeriod 365']] },
{ sh:'ps', c:'Get-Team', t:'cloud', d:'Lister les équipes Teams', s:'Get-Team [-DisplayName n] [-Visibility Public|Private] [-Archived $b] [-User upn]',
  o:[
  ['(aucun)','Toutes les équipes','Get-Team | Select-Object DisplayName, Visibility, Archived, GroupId'],
  ['-Visibility','Équipes publiques','Get-Team -Visibility Public'],
  ['-User','Équipes d’un utilisateur','Get-Team -User jmartin@entreprise.fr'],
  ['Get-TeamUser','Membres et propriétaires','Get-TeamUser -GroupId $t.GroupId'],
  ['New-Team','Créer une équipe privée','New-Team -DisplayName "EQ-Projet Migration" -Visibility Private -Owner admin01@entreprise.fr']] },
{ sh:'ps', c:'New-CsTeamsMeetingPolicy', t:'cloud', d:'Créer une stratégie de réunion Teams', s:'New-CsTeamsMeetingPolicy -Identity n [-AllowCloudRecording $b] [-AllowTranscription $b] [-AutoAdmittedUsers v] [-AllowAnonymousUsersToJoinMeeting $b] …',
  o:[
  ['-AllowCloudRecording','Enregistrement des réunions','New-CsTeamsMeetingPolicy -Identity "Sans-Enregistrement" -AllowCloudRecording $false'],
  ['-AutoAdmittedUsers','Qui contourne la salle d’attente','New-CsTeamsMeetingPolicy -Identity "Salle-Attente" -AutoAdmittedUsers EveryoneInCompanyExcludingGuests'],
  ['-AllowAnonymousUsersToJoinMeeting','Participants anonymes','Set-CsTeamsMeetingPolicy -Identity Global -AllowAnonymousUsersToJoinMeeting $false'],
  ['Grant-CsTeamsMeetingPolicy','Attribuer à un utilisateur','Grant-CsTeamsMeetingPolicy -Identity jmartin@entreprise.fr -PolicyName "Sans-Enregistrement"'],
  ['Get-CsTeamsMeetingPolicy','Lister','Get-CsTeamsMeetingPolicy | Select-Object Identity, AllowCloudRecording']] },
{ sh:'ps', c:'New-CsGroupPolicyAssignment', t:'cloud', d:'Attribuer une stratégie Teams à un groupe', s:'New-CsGroupPolicyAssignment -GroupId id -PolicyType type -PolicyName n -Rank n',
  o:[
  ['-PolicyType -Rank','Stratégie de réunion pour le groupe RH (rang 1 prioritaire)','New-CsGroupPolicyAssignment -GroupId $g.Id -PolicyType TeamsMeetingPolicy -PolicyName "Sans-Enregistrement" -Rank 1'],
  ['Get-CsGroupPolicyAssignment','Vérifier','Get-CsGroupPolicyAssignment -PolicyType TeamsMeetingPolicy']] },

/* ---------------- Synchronisation AD ---------------- */
{ sh:'ps', c:'Get-ADSyncScheduler', t:'cloud', d:'État du planificateur Microsoft Entra Connect Sync (sur le serveur de synchronisation)', s:'Get-ADSyncScheduler',
  o:[
  ['(aucun)','Cycle activé, intervalle, prochaine exécution','Get-ADSyncScheduler | Select-Object SyncCycleEnabled, CurrentlyEffectiveSyncCycleInterval, NextSyncCycleStartTimeInUTC'],
  ['Set-ADSyncScheduler','Suspendre le cycle (maintenance)','Set-ADSyncScheduler -SyncCycleEnabled $false']] },
{ sh:'ps', c:'Start-ADSyncSyncCycle', t:'cloud', d:'Forcer une synchronisation Entra Connect', s:'Start-ADSyncSyncCycle -PolicyType Delta|Initial',
  o:[
  ['-PolicyType Delta','Modifications depuis le dernier cycle','Start-ADSyncSyncCycle -PolicyType Delta'],
  ['-PolicyType Initial','Synchronisation complète (après changement de règles ou de filtrage)','Start-ADSyncSyncCycle -PolicyType Initial']] },
{ sh:'ps', c:'Get-ADForest', t:'ad', d:'Informations sur la forêt Active Directory (domaines, suffixes UPN, rôles)', s:'Get-ADForest [-Identity f]',
  o:[
  ['(aucun)','Forêt courante','Get-ADForest | Select-Object Name, Domains, UPNSuffixes, SchemaMaster, DomainNamingMaster'],
  ['ForestMode','Niveau fonctionnel','(Get-ADForest).ForestMode']] },
{ sh:'ps', c:'Set-ADForest', t:'ad', d:'Modifier la forêt Active Directory (suffixes UPN)', s:'Set-ADForest -Identity f -UPNSuffixes @{Add=…|Remove=…}',
  o:[
  ['-UPNSuffixes @{Add}','Ajouter un suffixe UPN routable','Get-ADForest | Set-ADForest -UPNSuffixes @{Add="entreprise.fr"}'],
  ['-UPNSuffixes @{Remove}','Retirer un suffixe','Set-ADForest entreprise.lan -UPNSuffixes @{Remove="ancien.fr"}']] },

/* ---------------- Outlook ---------------- */
{ sh:'cmd', c:'outlook', t:'messagerie', d:'Lancer Outlook avec des options de dépannage', s:'outlook.exe [/safe] [/resetnavpane] [/cleanviews] [/profiles] [/rpcdiag]',
  o:[
  ['/safe','Mode sans échec, sans compléments','outlook.exe /safe'],
  ['/profiles','Choisir un profil au démarrage','outlook.exe /profiles'],
  ['/resetnavpane','Réinitialiser le volet de navigation','outlook.exe /resetnavpane'],
  ['/cleanviews','Restaurer les affichages par défaut','outlook.exe /cleanviews'],
  ['/cleanreminders','Effacer et régénérer les rappels','outlook.exe /cleanreminders'],
  ['/rpcdiag','Afficher l’état des connexions au serveur','outlook.exe /rpcdiag'],
  ['scanpst','Réparer un fichier PST (Outlook fermé)','"C:\\Program Files\\Microsoft Office\\root\\Office16\\SCANPST.EXE"']] }
);
