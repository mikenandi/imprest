# IMPRESS MANAGEMENT SYSTEM - COMPLETE GHERKIN USER STORIES

> **Africa context:** Examples use **Wako Logistics Ltd** (Tanzania) unless stated otherwise. Monetary values are in the tenant's currency (default **TZS**). See `.agents/references/africa-context.md`.

---

# EPIC 0: TENANT/ORGANIZATION MANAGEMENT

```gherkin
# ============================================
# FILE: epic-0-tenant-management.feature
# ============================================

# ============================================
# FEATURE: Super Admin Authentication
# ============================================
Feature: Super Admin Authentication
  As a Super Administrator
  I want to securely log into the admin console
  So that I can manage organizations

  Background:
    Given the Super Admin database has the following records:
      | email              | password_hash | full_name   |
      | admin@ims.wako.africa  | hashed_pass   | Super Admin |

  Scenario: Successful login with valid credentials
    Given I navigate to "https://admin.ims.wako.africa/login"
    When I enter email "admin@ims.wako.africa" in the email field
    And I enter password "SecurePass123" in the password field
    And I click the "Login" button
    Then I should be redirected to "https://admin.ims.wako.africa/dashboard"
    And I should see a welcome message "Welcome, Super Admin"
    And I should see the Super Admin dashboard with organization metrics
    And my last login timestamp should be updated in the database
    And a session cookie "admin_session" should be set with a JWT token
    And the JWT token should expire in 60 minutes

  Scenario: Failed login with invalid credentials
    Given I navigate to "https://admin.ims.wako.africa/login"
    When I enter email "admin@ims.wako.africa" in the email field
    And I enter password "WrongPassword123" in the password field
    And I click the "Login" button
    Then I should see an error message "Invalid email or password"
    And I should remain on the login page
    And the failed attempt counter for this email should increment to 1

  Scenario: Account lockout after multiple failed attempts
    Given I have failed to login 3 times consecutively with wrong passwords
    And the failed attempt counter is now 3
    When I attempt to login for the 4th time with valid credentials
    Then I should see "Account locked for 15 minutes due to multiple failed attempts"
    And the login should be blocked
    And I cannot attempt another login for 15 minutes
    And after 15 minutes, I should be able to login successfully

  Scenario: Forgot password flow
    Given I navigate to "https://admin.ims.wako.africa/login"
    When I click "Forgot Password"
    Then I should be redirected to "https://admin.ims.wako.africa/forgot-password"
    When I enter email "admin@ims.wako.africa"
    And I click "Send Reset Link"
    Then an email should be sent to "admin@ims.wako.africa"
    And the email should contain a secure password reset link
    And the reset link should contain a JWT token valid for 1 hour
    And I should see "Password reset link sent to your email"

  Scenario: Password reset with valid token
    Given I have received a password reset email
    When I click the reset link in the email
    Then I should be redirected to "https://admin.ims.wako.africa/reset-password?token=valid_token"
    And I should see the password reset form
    When I enter new password "NewSecurePass456!" and confirm it
    And I click "Reset Password"
    Then my password should be updated in the database
    And I should see "Password reset successfully. Please login with your new password."
    And I should be redirected to the login page

  Scenario: Password reset with expired token
    Given I have received a password reset email
    And the reset token has expired (after 1 hour)
    When I click the reset link in the email
    Then I should see "The password reset link has expired. Please request a new one."
    And I should be redirected to the forgot password page

  Scenario: Super Admin logout
    Given I am logged in as a Super Admin
    When I click the "Logout" button in the navigation menu
    Then I should see a confirmation "Are you sure you want to logout?"
    When I confirm
    Then my session should be terminated
    And the JWT token should be invalidated
    And I should be redirected to the login page
    And I should see "You have been logged out successfully"

  Scenario: Session timeout due to inactivity
    Given I am logged in as a Super Admin
    And I have been inactive for 58 minutes
    When I try to perform an action (e.g., click on Organizations menu)
    Then I should see a warning "Your session will expire in 2 minutes. Click 'Stay Logged In' to continue."
    If I do not click "Stay Logged In" and remain inactive for 2 more minutes
    Then I should be automatically logged out
    And I should see "Session expired due to inactivity. Please login again."
    And I should be redirected to the login page
```

---

```gherkin
# ============================================
# FEATURE: Organization Registration
# ============================================
Feature: Organization Registration
  As a Super Administrator
  I want to register new organizations
  So that they can use the Impress Management System

  Background:
    Given I am logged in as a Super Admin
    And I have the following permissions: ["CREATE_ORGANIZATION", "VIEW_ORGANIZATIONS"]

  Scenario: Register a new organization successfully
    Given I am on the Super Admin dashboard
    When I click the "Register Organization" button
    Then I should be redirected to "https://admin.ims.wako.africa/organizations/register"
    And I should see the organization registration form
    When I fill in the following fields:
      | Field Name            | Value                                      |
      | Organization Name     | Wako Logistics Ltd                           |
      | Registration Number   | REG-123456789                              |
      | Industry Type         | Technology                                 |
      | Country               | Tanzania                              |
      | Timezone              | Africa/Dar_es_Salaam                           |
      | Contact Email         | admin@wakologistics.co.tz                             |
      | Contact Phone         | +255712123-4567                            |
      | Physical Address      | 123 Business St, Dar es Salaam        |
    And I upload a company logo "acme_logo.png" (200KB)
    And I upload a tax certificate "tax_certificate.pdf" (1.5MB)
    When I click "Register"
    Then a new tenant should be created in the database with:
      | Field                | Expected Value                            |
      | organization_name    | Wako Logistics Ltd                          |
      | tenant_code          | TEN-00001 (auto-generated)               |
      | registration_number  | REG-123456789                             |
      | is_active            | false                                     |
      | is_suspended         | false                                     |
      | status               | pending_activation                        |
    And the logo should be stored at "storage/tenants/TEN-00001/logo.png"
    And the tax certificate should be stored at "storage/tenants/TEN-00001/tax_certificate.pdf"
    And I should see a success message "Organization registered successfully. Awaiting activation."
    And the organization should appear in the organizations list with status "pending_activation"
    And an entry should be created in tenant_activity_logs with action_type "REGISTERED"

  Scenario: Duplicate registration number validation
    Given I am logged in as a Super Admin
    And an organization with registration number "REG-123456789" already exists
    When I navigate to the registration form
    And I fill in all required fields with registration number "REG-123456789"
    And I click "Register"
    Then I should see an error message "Registration number already exists"
    And the error should be highlighted on the registration number field
    And the registration should be blocked
    And no new tenant should be created

  Scenario: Duplicate organization name validation
    Given I am logged in as a Super Admin
    And an organization with name "Wako Logistics Ltd" already exists
    When I navigate to the registration form
    And I fill in all required fields with organization name "Wako Logistics Ltd"
    And I click "Register"
    Then I should see a warning "Organization name already exists. Did you mean to search for existing organization?"
    And I should have the option to:
      | Option               | Action                                    |
      | Proceed anyway       | Create organization with duplicate name   |
      | Cancel               | Return to registration form              |
      | Search existing      | Redirect to search page                  |

  Scenario: Required field validation
    Given I am logged in as a Super Admin
    When I navigate to the registration form
    And I leave the "Organization Name" field empty
    And I fill in all other required fields
    When I click "Register"
    Then I should see "Organization Name is required" error message
    And the organization name field should be highlighted in red
    And the registration should not be submitted
    And no tenant should be created

  Scenario: Invalid email format validation
    Given I am logged in as a Super Admin
    When I navigate to the registration form
    And I fill in all required fields
    And I enter "invalid-email" in the Contact Email field
    When I click "Register"
    Then I should see "Please enter a valid email address" error message
    And the contact email field should be highlighted in red
    And the registration should not be submitted

  Scenario: File size validation for logo
    Given I am logged in as a Super Admin
    When I navigate to the registration form
    And I fill in all required fields
    And I upload a logo file that is 6 MB (exceeds 5 MB limit)
    When I click "Register"
    Then I should see "Logo file size exceeds maximum limit of 5 MB"
    And the registration should not be submitted
    And the file should not be uploaded to storage

  Scenario: File type validation
    Given I am logged in as a Super Admin
    When I navigate to the registration form
    And I fill in all required fields
    And I upload a logo file with extension ".exe"
    When I click "Register"
    Then I should see "File type not allowed. Allowed types: PNG, JPG, JPEG, SVG"
    And the registration should not be submitted

  Scenario: Auto-generation of tenant code
    Given I am logged in as a Super Admin
    And there are currently 3 organizations in the system
    When I register a new organization
    Then the system should generate tenant code "TEN-00004"
    And the tenant code should be unique and follow the format "TEN-XXXXX"

  Scenario: Audit trail for organization registration
    Given I register a new organization "Wako Logistics Ltd"
    When the registration is complete
    Then the tenant_activity_logs table should have an entry:
      | Field               | Value                        |
      | tenant_id           | [New tenant ID]              |
      | action_type         | REGISTERED                   |
      | action_description  | Organization registered by Super Admin |
      | performed_by        | [Super Admin ID]             |
      | ip_address          | 192.168.1.100                |
      | user_agent          | Mozilla/5.0 ...              |
      | metadata            | {"registration_number": "REG-123456789"} |
    And the created_at timestamp should be within 1 second of registration time

  Scenario: Organization registration email notification
    Given I register a new organization "Wako Logistics Ltd"
    When the registration is complete
    Then an email should be sent to the organization's contact email "admin@wakologistics.co.tz"
    And the email should contain:
      | Field          | Value                        |
      | Subject        | Welcome to Impress Management System |
      | Organization   | Wako Logistics Ltd             |
      | Status         | Pending Activation           |
      | Next Steps     | Your organization will be activated within 2-3 business days |
      | Support Contact| support@ims.wako.africa          |
    And the email should be sent from "no-reply@ims.wako.africa"
```

---

```gherkin
# ============================================
# FEATURE: Organization Activation and Suspension
# ============================================
Feature: Organization Activation and Suspension
  As a Super Administrator
  I want to activate or suspend organizations
  So that I can control access to the system

  Background:
    Given I am logged in as a Super Admin
    And I have the following organizations in the system:
      | Organization Name | Tenant Code | Status              | Contact Email      |
      | Wako Logistics Ltd  | TEN-00001   | pending_activation  | admin@wakologistics.co.tz     |
      | Nairobi Tech Solutions Ltd   | TEN-00002   | Active              | admin@beta.com     |
      | Gamma LLC         | TEN-00003   | Suspended           | admin@gamma.com    |

  Scenario: Activate a pending organization
    Given I am on the Super Admin dashboard
    When I click "Organizations" in the navigation menu
    Then I should see a list of all organizations
    When I find "Wako Logistics Ltd" with status "pending_activation"
    And I click the "Activate" button for that organization
    Then a modal should appear with title "Activate Organization"
    And the modal should show:
      | Field              | Value                        |
      | Organization Name  | Wako Logistics Ltd             |
      | Current Status     | pending_activation           |
      | Contact Email      | admin@wakologistics.co.tz               |
    And I see a text area for "Activation Reason"
    When I enter "All documents verified and payment received" as the activation reason
    And I click "Confirm Activation"
    Then the organization status should change to "Active"
    And the is_active flag should be set to true
    And the activated_at timestamp should be set to the current time
    And I should see a success message "Organization activated successfully"
    And an email should be sent to admin@wakologistics.co.tz with subject "Your Impress Organization has been Activated"
    And the email should contain login instructions and temporary credentials
    And an entry should be created in tenant_activity_logs with action_type "ACTIVATED"

  Scenario: Activate organization with default settings
    Given I activate "Wako Logistics Ltd"
    Then the following default settings should be created for the organization:
      | Setting                    | Default Value              |
      | approval_threshold_level1  | 5000                       |
      | approval_threshold_level2  | 10000                      |
      | retirement_period_days     | 14                         |
      | currency                   | TZS                        |
      | date_format                | MM/DD/YYYY                 |
      | timezone                   | Africa/Dar_es_Salaam           |
      | max_attachments_per_request| 5                          |
      | max_file_size_mb           | 10                         |

  Scenario: Suspend an active organization
    Given I am on the Organizations page
    When I find "Nairobi Tech Solutions Ltd" with status "Active"
    And I click the "Suspend" button for that organization
    Then a modal should appear with title "Suspend Organization"
    And the modal should show a warning "This will immediately lock out all users in this organization"
    When I enter suspension reason "Payment overdue for 30 days"
    And I click "Confirm Suspension"
    Then the organization status should change to "Suspended"
    And the is_suspended flag should be set to true
    And the suspension_reason field should be set to "Payment overdue for 30 days"
    And I should see a success message "Organization suspended successfully"
    And an email should be sent to admin@beta.com with subject "Your Impress Organization has been Suspended"
    And the email should contain the suspension reason
    And an entry should be created in tenant_activity_logs with action_type "SUSPENDED"

  Scenario: Suspend organization with immediate effect on users
    Given I suspend "Nairobi Tech Solutions Ltd"
    When any user from "Nairobi Tech Solutions Ltd" tries to login
    Then they should see "Your organization has been suspended. Please contact your administrator."
    And they should be redirected to a read-only page
    And they cannot create new requests, approvals, or any write operations
    But they can view historical data

  Scenario: Reactivate a suspended organization
    Given I am on the Organizations page
    When I find "Gamma LLC" with status "Suspended"
    And I click the "Reactivate" button for that organization
    Then a modal should appear with title "Reactivate Organization"
    When I enter reactivation reason "Payment received, reactivating account"
    And I click "Confirm Reactivation"
    Then the organization status should change to "Active"
    And the is_suspended flag should be set to false
    And the is_active flag should be set to true
    And I should see a success message "Organization reactivated successfully"
    And an email should be sent to admin@gamma.com with subject "Your Impress Organization has been Reactivated"
    And all users from "Gamma LLC" should be able to login again

  Scenario: Cannot suspend an already suspended organization
    Given I am on the Organizations page
    When I find "Gamma LLC" with status "Suspended"
    Then the "Suspend" button should be disabled or hidden
    And I should see a badge "Already Suspended"

  Scenario: Cannot activate an already active organization
    Given I am on the Organizations page
    When I find "Nairobi Tech Solutions Ltd" with status "Active"
    Then the "Activate" button should be disabled or hidden
    And I should see a badge "Already Active"

  Scenario: Audit trail for suspension
    Given I suspend "Nairobi Tech Solutions Ltd" with reason "Payment overdue"
    Then the tenant_activity_logs table should have an entry:
      | Field               | Value                        |
      | tenant_id           | TEN-00002                    |
      | action_type         | SUSPENDED                    |
      | action_description  | Organization suspended by Super Admin |
      | performed_by        | [Super Admin ID]             |
      | metadata            | {"suspension_reason": "Payment overdue"} |
    And the audit log should show the before and after state of the organization

  Scenario: Delete organization (soft delete)
    Given I am on the Organizations page
    When I find a test organization "Test Corp" with status "Active"
    And I click the "Delete" button for that organization
    Then a modal should appear with title "Delete Organization"
    And the modal should show a warning "This will permanently remove all data for this organization. This action cannot be undone."
    When I type "DELETE" in the confirmation field
    And I click "Confirm Delete"
    Then the organization should be soft-deleted (deleted_at timestamp set)
    And the organization should no longer appear in the main organizations list
    But the organization should be recoverable by a Super Admin from the "Trash" section
    And all users from this organization should be locked out
```

---

```gherkin
# ============================================
# FEATURE: Organization Admin Onboarding
# ============================================
Feature: Organization Admin Onboarding
  As a Super Administrator
  I want to onboard the primary admin for an organization
  So that they can manage their tenant

  Background:
    Given I am logged in as a Super Admin
    And I have selected "Wako Logistics Ltd" (TEN-00001)
    And I am on the organization details page

  Scenario: Create the first organization admin
    Given I am on the organization details page for "Wako Logistics Ltd"
    When I click "Add Organization Admin"
    Then a modal should appear with title "Add Organization Admin"
    And I should see the following form fields:
      | Field          | Type        | Required | Validation                      |
      | Full Name      | Text        | Yes      | Minimum 2 characters            |
      | Email          | Email       | Yes      | Valid email format              |
      | Phone          | Text        | No       | Valid phone format              |
      | Is Primary     | Checkbox    | No       | Default: false                  |
    When I fill in:
      | Field          | Value                 |
      | Full Name      | John Mwangi              |
      | Email          | john.mwangi@wakologistics.co.tz     |
      | Phone          | +255712987-6543      |
      | Is Primary     | true                  |
    And I click "Create Admin"
    Then a new user should be created in the database with:
      | Field               | Expected Value                 |
      | tenant_id           | TEN-00001                      |
      | employee_id         | ADMIN-001 (auto-generated)     |
      | email               | john.mwangi@wakologistics.co.tz              |
      | full_name           | John Mwangi                       |
      | phone               | +255712987-6543                |
      | is_active           | true                           |
      | role                | Organization Admin             |
      | is_primary_admin    | true                           |
    And a temporary password should be generated
    And the password should follow the format: "Temp@[8-digit-alphanumeric]"
    And a welcome email should be sent to john.mwangi@wakologistics.co.tz with:
      | Field          | Value                                    |
      | Subject        | Welcome to Impress Management System     |
      | From            | no-reply@ims.wako.africa                     |
      | Content        | Welcome John Mwangi,                       |
      |                | You have been designated as the Organization Admin for Wako Logistics Ltd. |
      |                | Please use the link below to set your password: |
      |                | [Secure link with token valid for 72 hours] |
      | Temp Password  | Temp@A7B3C9D1                           |
    And I should see a success message "Organization admin created successfully"

  Scenario: Create additional admin (non-primary)
    Given I am on the organization details page for "Wako Logistics Ltd"
    And John Mwangi is already the primary admin
    When I click "Add Organization Admin"
    And I fill in:
      | Field          | Value                     |
      | Full Name      | Sarah Smith               |
      | Email          | sarah.smith@acme.com      |
      | Phone          | +255712987-6543          |
      | Is Primary     | false                     |
    And I click "Create Admin"
    Then Sarah Smith should be created as an admin with is_primary_admin = false
    And a welcome email should be sent to sarah.smith@acme.com
    And I should see "Additional admin created successfully"

  Scenario: Duplicate email validation within organization
    Given I am on the organization details page for "Wako Logistics Ltd"
    And John Mwangi already exists as an admin with email john.mwangi@wakologistics.co.tz
    When I try to create another admin with the same email "john.mwangi@wakologistics.co.tz"
    Then I should see an error message "User with this email already exists in this organization"
    And the creation should be blocked

  Scenario: Duplicate email allowed across organizations
    Given I am on the organization details page for "Wako Logistics Ltd"
    And a user "john.mwangi@wakologistics.co.tz" exists in "Nairobi Tech Solutions Ltd"
    When I try to create an admin with email "john.mwangi@wakologistics.co.tz" in "Wako Logistics Ltd"
    Then the user should be created successfully
    And the email "john.mwangi@wakologistics.co.tz" should be associated with both tenants

  Scenario: Welcome email with password setup flow
    Given an organization admin has been created
    When the welcome email is sent
    And the user clicks the secure link in the email
    Then they should be redirected to "https://app.ims.wako.africa/set-password?token=valid_token&tenant=TEN-00001"
    And they should see the password setup form with:
      | Field               | Placeholder          |
      | New Password        | Enter new password   |
      | Confirm Password    | Confirm password     |
      | Terms and Conditions| Checkbox to accept   |
    When they enter a password that meets the requirements:
      | Requirement                         | Example          |
      | Minimum 8 characters               | ********         |
      | At least one uppercase letter      | A-Z              |
      | At least one lowercase letter      | a-z              |
      | At least one number                | 0-9              |
      | At least one special character     | !@#$%^&*         |
    And they accept the terms
    And they click "Set Password"
    Then their password should be updated in the database
    And the temporary password should be invalidated
    And they should be redirected to the login page
    And they can now log in with their new password

  Scenario: Password setup link expiration
    Given an organization admin has been created
    And 73 hours have passed (link expires in 72 hours)
    When the user clicks the secure link in the email
    Then they should see "The password setup link has expired. Please request a new one."
    And they should be redirected to the forgot password page

  Scenario: List organization admins
    Given I am on the organization details page for "Wako Logistics Ltd"
    When I scroll to the "Admins" section
    Then I should see a list of all admins with:
      | Field           | Description                    |
      | Name            | Full name of admin            |
      | Email           | Email address                 |
      | Phone           | Phone number                  |
      | Role            | Organization Admin             |
      | Primary         | Yes/No badge                  |
      | Status          | Active/Inactive               |
      | Last Login      | Timestamp of last login       |
      | Actions         | Edit/Remove buttons           |

  Scenario: Remove an organization admin
    Given I am on the organization details page for "Wako Logistics Ltd"
    And I am viewing the admins list
    When I click "Remove" on a secondary admin "Sarah Smith"
    Then a confirmation modal should appear with "Remove Admin" title
    And the modal should warn "This will remove Sarah Smith's access to the system. Are you sure?"
    When I click "Confirm Remove"
    Then the user's is_active flag should be set to false
    And the user should be removed from the admins list
    And the user should receive an email "Your admin access has been removed"
    And I should see "Admin removed successfully"

  Scenario: Cannot remove the last primary admin
    Given I am on the organization details page for "Wako Logistics Ltd"
    And "John Mwangi" is the only primary admin
    When I try to remove "John Mwangi"
    Then I should see an error message "Cannot remove the last primary admin. Please assign another primary admin first."
    And the removal should be blocked

  Scenario: Change primary admin
    Given I am on the organization details page for "Wako Logistics Ltd"
    And "John Mwangi" is the primary admin
    And "Sarah Smith" is a secondary admin
    When I click "Make Primary" on "Sarah Smith"
    Then a confirmation modal should appear "Make Sarah Smith the primary admin?"
    When I confirm
    Then John Mwangi's is_primary_admin should be set to false
    And Sarah Smith's is_primary_admin should be set to true
    And both admins should receive notifications about the change
    And the audit log should record the change
```

---

```gherkin
# ============================================
# FEATURE: Subscription Management
# ============================================
Feature: Subscription Management
  As a Super Administrator
  I want to manage subscription plans for organizations
  So that I can control access based on their subscription

  Background:
    Given I am logged in as a Super Admin
    And I have selected "Wako Logistics Ltd" (TEN-00001)
    And I am on the organization details page

  Scenario: Assign subscription plan to a new organization
    Given I am on the organization details page for "Wako Logistics Ltd"
    When I click "Subscription Settings" tab
    Then I should see the current subscription details:
      | Field              | Value                    |
      | Current Plan       | None (Not Set)          |
      | Start Date         | -                        |
      | End Date           | -                        |
      | Billing Cycle      | -                        |
    When I click "Assign Plan"
    And I fill in:
      | Field              | Value                    |
      | Plan               | Enterprise               |
      | Start Date         | 2026-01-01               |
      | End Date           | 2026-12-31               |
      | Billing Cycle      | Annual                   |
    And I enter change reason "Initial setup" in the notes field
    When I click "Save"
    Then the organization's subscription should be updated:
      | Field              | Expected Value           |
      | subscription_plan  | Enterprise               |
      | subscription_start_date | 2026-01-01          |
      | subscription_end_date   | 2026-12-31          |
      | billing_cycle      | Annual                   |
    And I should see a success message "Subscription plan assigned successfully"
    And an entry should be created in subscription_logs:
      | Field          | Value                    |
      | tenant_id      | TEN-00001                |
      | old_plan       | null                     |
      | new_plan       | Enterprise               |
      | old_end_date   | null                     |
      | new_end_date   | 2026-12-31               |
      | change_reason  | Initial setup            |
      | changed_by     | [Super Admin ID]         |

  Scenario: Update subscription plan
    Given I am on the subscription settings page for "Wako Logistics Ltd"
    And the current plan is "Standard" (expiring 2026-06-30)
    When I click "Update Plan"
    And I change:
      | Field              | Value                    |
      | Plan               | Enterprise               |
      | End Date           | 2027-06-30               |
      | Billing Cycle      | Annual                   |
    And I enter change reason "Upgrading for more features" in the notes field
    When I click "Save"
    Then the subscription should be updated
    And the subscription_logs should show:
      | Field          | Value                    |
      | old_plan       | Standard                 |
      | new_plan       | Enterprise               |
      | old_end_date   | 2026-06-30               |
      | new_end_date   | 2027-06-30               |
      | change_reason  | Upgrading for more features |

  Scenario: Subscription expiry - 30 day reminder
    Given an organization's subscription is expiring in 30 days
    When the daily subscription check cron job runs
    Then an email should be sent to the organization admin(s)
    And the email should contain:
      | Field          | Value                        |
      | Subject        | Subscription Expiry Reminder |
      | Organization   | Wako Logistics Ltd             |
      | Days Remaining | 30                           |
      | Expiry Date    | 2026-12-31                   |
      | Action         | Please renew your subscription to avoid service interruption |
    And an in-app notification should be created for the organization admin

  Scenario: Subscription expiry - 15 day reminder
    Given an organization's subscription is expiring in 15 days
    When the daily subscription check cron job runs
    Then an email should be sent to the organization admin(s)
    And the email should contain:
      | Field          | Value                        |
      | Subject        | Subscription Expiry Reminder |
      | Days Remaining | 15                           |
      | Expiry Date    | 2026-12-31                   |
      | Action         | Please renew your subscription to avoid service interruption |

  Scenario: Subscription expiry - 7 day reminder
    Given an organization's subscription is expiring in 7 days
    When the daily subscription check cron job runs
    Then an email should be sent to the organization admin(s)
    And the email should contain:
      | Field          | Value                        |
      | Subject        | URGENT: Subscription Expires in 7 Days |
      | Expiry Date    | 2026-12-31                   |
      | Action         | RENEW NOW                    |
      | Link           | [Link to subscription page]  |

  Scenario: Subscription expiry - 1 day reminder
    Given an organization's subscription is expiring in 1 day
    When the daily subscription check cron job runs
    Then an email should be sent to the organization admin(s)
    And the email should contain:
      | Field          | Value                        |
      | Subject        | FINAL REMINDER: Subscription Expires Tomorrow |
      | Action         | Your access will be restricted. Renew immediately. |

  Scenario: Expired subscription restricts access
    Given an organization's subscription has expired (end_date < today)
    When any user from the organization tries to log in
    Then they should see a message "Your organization's subscription has expired. Please contact your administrator."
    And they should be redirected to a read-only view
    And organization status should be read_only
    And they cannot:
      | Action                 | Result                      |
      | Create new requests    | Blocked (button disabled)   |
      | Approve requests       | Blocked                     |
      | Edit existing requests | Blocked                     |
      | View reports          | Allowed (read-only)         |
      | View history          | Allowed (read-only)         |

  Scenario: Subscription expiry grace period
    Given an organization's subscription has expired
    And the grace period is 7 days
    When a user tries to login during the grace period
    Then they should see a warning "Your subscription has expired but you are in the grace period. Please renew within 7 days to avoid complete access loss."
    And they should have full access (read and write)

  Scenario: Renew subscription after expiry
    Given an organization's subscription expired on 2026-06-30
    When the Super Admin updates the subscription with:
      | Field              | Value                    |
      | Plan               | Enterprise               |
      | Start Date         | 2026-07-01               |
      | End Date           | 2027-06-30               |
      | Billing Cycle      | Annual                   |
    When the organization admin logs in
    Then they should have full access restored
    And they should see "Your subscription has been renewed"

  Scenario: View subscription history
    Given I am on the subscription settings page for "Wako Logistics Ltd"
    When I click "View History"
    Then I should see a list of all subscription changes:
      | Date Changed  | Old Plan  | New Plan  | Changed By  | Reason               |
      | 2026-01-15    | None      | Standard  | Super Admin | Initial setup        |
      | 2026-06-25    | Standard  | Enterprise| Super Admin | Upgrading for features |
    And I can export the history as CSV or PDF
```

---

```gherkin
# ============================================
# FEATURE: Super Admin Dashboard
# ============================================
Feature: Super Admin Dashboard
  As a Super Administrator
  I want to see overall system usage across all organizations
  So that I can monitor the health and growth of the platform

  Background:
    Given I am logged in as a Super Admin
    And I am on the Super Admin dashboard

  Scenario: View dashboard summary metrics
    Given I am on the Super Admin dashboard
    Then I should see the following summary cards:
      | Metric                      | Description                                    |
      | Total Organizations         | Count of all registered organizations         |
      | Active Organizations        | Count of organizations with is_active = true  |
      | Total Users                 | Sum of users across all organizations         |
      | Total Requests              | Sum of requests across all organizations      |
      | Total Disbursed Amount      | Sum of all disbursed amounts (formatted)      |
      | Total Storage Used          | Sum of storage used (formatted: GB/TB)        |
    And each card should show the current value and a trend indicator (up/down/neutral)
    And clicking on any card should navigate to the detailed view for that metric

  Scenario: View organization list with status
    Given I am on the Super Admin dashboard
    When I scroll to the "Organizations" section
    Then I should see a table with the following columns:
      | Column               | Description                          |
      | Organization Name    | Name of the organization             |
      | Tenant Code          | Unique identifier (TEN-XXXXX)        |
      | Status               | Active/Pending/Suspended             |
      | Users                | Count of users                       |
      | Requests             | Count of total requests              |
      | Disbursed Amount     | Total disbursed (currency format)    |
      | Storage Used         | Storage usage (GB)                   |
      | Subscription Plan    | Basic/Standard/Enterprise            |
      | Actions              | View/Edit/Suspend/Activate buttons   |
    And I can search, filter, and sort the table

  Scenario: View organization growth trends
    Given I am on the Super Admin dashboard
    When I click the "Growth Trends" chart
    Then I should see a line chart showing:
      | X-Axis  | Y-Axis                   |
      | Months  | New Organizations per Month |
      | Months  | Active Users per Month    |
      | Months  | Requests per Month        |
    And I can filter the date range (Last 12 months / Last 6 months / Custom)
    And I can hover over data points to see exact values

  Scenario: View subscription distribution
    Given I am on the Super Admin dashboard
    When I look at the "Subscription Distribution" section
    Then I should see a pie chart showing:
      | Segment        | Percentage |
      | Basic          | 44%        |
      | Standard       | 33%        |
      | Enterprise     | 23%        |
    And clicking on a segment should filter the organizations list by that plan

  Scenario: View storage warnings
    Given I am on the Super Admin dashboard
    When I look at the "Storage Warnings" section
    Then I should see a list of organizations exceeding 80% storage usage:
      | Organization Name | Storage Used | Storage Limit | Usage % |
      | Nairobi Tech Solutions Ltd   | 9.2 GB       | 10 GB         | 92%     |
      | Gamma LLC         | 18.5 GB      | 20 GB         | 93%     |
    And each warning should have a "Contact Admin" button
    And I should see an option to "Increase Storage Limit" for each organization

  Scenario: View recent activity feed
    Given I am on the Super Admin dashboard
    When I look at the "Recent Activity" feed
    Then I should see the 10 most recent actions:
      | Timestamp      | Action                    | Organization    | Performed By    |
      | 10:30 Jun 25   | Organization Activated    | Wako Logistics      | Super Admin     |
      | 09:15 Jun 25   | User Created              | Nairobi Tech Solutions Ltd| Beta Admin      |
      | 08:45 Jun 25   | Request Approved          | Gamma LLC      | Amina Hassan      |
    And I can click on any activity to view more details

  Scenario: Date range filter on dashboard
    Given I am on the Super Admin dashboard
    When I select "Last 30 Days" from the date filter dropdown
    Then all metrics should update to show only data from the last 30 days
    And the charts should refresh with the new date range

  Scenario: Export dashboard data
    Given I am on the Super Admin dashboard
    When I click "Export Report"
    Then a modal should appear with export options:
      | Option          | Description                        |
      | Format          | PDF / Excel / CSV                 |
      | Date Range      | Current filtered range            |
      | Include Charts  | Yes/No checkbox                   |
      | Include Data    | Yes/No checkbox                   |
    When I select "PDF" and click "Export"
    Then a PDF report should be generated and downloaded
    And the PDF should include all dashboard metrics and charts
```

---

```gherkin
# ============================================
# FEATURE: Global Audit
# ============================================
Feature: Global Audit
  As a Super Administrator
  I want to audit all tenant activities
  So that I can ensure compliance and security

  Background:
    Given I am logged in as a Super Admin
    And I am on the Global Audit page

  Scenario: View global audit logs
    Given I am on the Global Audit page
    Then I should see a table with the following columns:
      | Column               | Description                          |
      | Timestamp            | Date and time of action              |
      | Organization         | Name of the organization             |
      | User                 | User who performed the action        |
      | Action Type          | CREATE/UPDATE/APPROVE/LOGIN etc.     |
      | Description          | Brief description of the action      |
      | IP Address           | IP address of the user               |
      | Details              | Expandable JSON metadata             |
    And the table should be paginated (25 records per page)

  Scenario: Filter audit logs by organization
    Given I am on the Global Audit page
    When I select "Wako Logistics Ltd" from the organization dropdown
    And I click "Apply Filters"
    Then I should only see audit logs from "Wako Logistics Ltd"
    And the total count should reflect the filtered results

  Scenario: Filter audit logs by date range
    Given I am on the Global Audit page
    When I set the date range from "2026-06-01" to "2026-06-25"
    And I click "Apply Filters"
    Then I should only see audit logs within this date range

  Scenario: Filter audit logs by action type
    Given I am on the Global Audit page
    When I select "ACTIVATE" from the action type dropdown
    And I click "Apply Filters"
    Then I should only see audit logs with action_type = "ACTIVATE"

  Scenario: Search audit logs by keyword
    Given I am on the Global Audit page
    When I enter "suspension" in the search box
    And I click "Search"
    Then I should only see audit logs containing the word "suspension" in the description

  Scenario: View detailed audit log
    Given I am on the Global Audit page
    When I click "View Details" on a log entry
    Then a modal should appear showing:
      | Field               | Value                        |
      | Timestamp           | 2026-06-25 10:30:00 UTC      |
      | Organization        | Wako Logistics Ltd             |
      | User                | Super Admin                  |
      | Action Type         | ACTIVATE                     |
      | IP Address          | 192.168.1.100                |
      | User Agent          | Mozilla/5.0 (Windows NT 10.0) |
      | Description         | Organization activated by Super Admin |
      | Metadata (JSON)     | {"activation_reason": "All documents verified"} |
    And I can copy the metadata to clipboard

  Scenario: Export global audit report
    Given I am on the Global Audit page
    When I apply filters (Organization: Wako Logistics, Date: Last 30 days)
    And I click "Export"
    Then a modal should appear with export options:
      | Option         | Value                                    |
      | Format         | Excel / CSV / PDF                       |
      | Include Columns| Timestamp, Organization, User, Action   |
    When I select "Excel" and click "Export"
    Then an Excel file should be downloaded with the filtered audit logs
    And the Excel file should include all filtered records with formatting

  Scenario: Audit log retention (7 years)
    Given I am on the Global Audit page
    When I try to view logs older than 7 years
    Then I should see a message "Logs older than 7 years are archived and can be requested from support"
    And the system should provide a "Request Archive" button

  Scenario: Super Admin cannot modify audit logs
    Given I am on the Global Audit page
    When I view a log entry
    Then I should NOT see any "Edit" or "Delete" buttons
    And I should see a message "Audit logs are immutable for compliance"

  Scenario: Realtime audit log updates
    Given I am on the Global Audit page
    And I have auto-refresh enabled
    When a new action occurs in the system (e.g., a user logs in)
    Then the audit log should automatically update to show the new entry
    And the new entry should be highlighted for 5 seconds
```

---

# EPIC 5: BUDGET MANAGEMENT

```gherkin
# ============================================
# FILE: epic-5-budget-management.feature
# ============================================

# ============================================
# FEATURE: Create Annual Budget
# ============================================
Feature: Create Annual Budget
  As an Organization Finance Manager
  I want to set budgets for Cost Centers
  So that I can control and monitor spending

  Background:
    Given I am logged in as a Finance Manager for "Wako Logistics Ltd"
    And I have the following cost centers:
      | Code    | Name                | Department  |
      | CC-001  | IT Operations       | IT          |
      | CC-002  | Marketing Campaign  | Marketing   |
      | CC-003  | R&D Projects        | R&D         |

  Scenario: Create a new annual budget
    Given I navigate to "Finance > Budgets"
    When I click "Create Budget"
    Then I should see the budget creation form
    When I fill in:
      | Field                | Value                        |
      | Cost Center          | IT Operations (CC-001)       |
      | Fiscal Year          | 2026                         |
      | Total Allocated      | $500,000.00                  |
    And I click "Save as Draft"
    Then a budget should be created with status "Draft"
    And the quarterly splits should be auto-calculated:
      | Quarter | Amount     |
      | Q1      | $125,000   |
      | Q2      | $125,000   |
      | Q3      | $125,000   |
      | Q4      | $125,000   |
    And I should see "Budget draft created successfully"

  Scenario: Override quarterly splits
    Given I am creating a budget for IT Operations
    When I enter total allocated amount "$500,000.00"
    And the system auto-calculates $125,000 per quarter
    When I manually override:
      | Quarter | Amount     |
      | Q1      | $200,000   |
      | Q2      | $100,000   |
      | Q3      | $100,000   |
      | Q4      | $100,000   |
    And I click "Save"
    Then the quarterly splits should be saved as overridden
    And the total should still sum to $500,000
    And I should see a note "Quarterly splits have been manually overridden"

  Scenario: Validate quarterly splits sum to total
    Given I am creating a budget for IT Operations
    When I enter total allocated amount "$500,000.00"
    And I manually override:
      | Quarter | Amount     |
      | Q1      | $200,000   |
      | Q2      | $100,000   |
      | Q3      | $100,000   |
      | Q4      | $50,000    |
    When I click "Save"
    Then I should see an error "Quarterly splits must sum to total allocated amount ($500,000). Current sum: $450,000"
    And the budget should not be saved

  Scenario: Duplicate budget validation
    Given a budget for "IT Operations" already exists for fiscal year 2026
    When I try to create another budget for "IT Operations" in fiscal year 2026
    Then I should see "A budget already exists for this cost center and fiscal year"
    And the creation should be blocked

  Scenario: Submit budget for approval
    Given I have created a budget for IT Operations
    When I click "Submit for Approval"
    Then the budget status should change to "Pending Approval"
    And the CFO should receive a notification "Budget for IT Operations ($500,000) needs your approval"
    And the budget should be locked from editing

  Scenario: CFO approves budget
    Given I am logged in as the CFO
    And there is a pending budget for IT Operations
    When I view the budget details
    And I click "Approve"
    And I enter approval note "Approved for fiscal year 2026"
    When I confirm
    Then the budget status should change to "Approved"
    And the approved_by field should be set to the CFO's user ID
    And the approved_at timestamp should be set
    And the budget should become active and available for spending

  Scenario: CFO rejects budget
    Given I am logged in as the CFO
    And there is a pending budget for IT Operations
    When I view the budget details
    And I click "Reject"
    And I enter rejection reason "Requested budget too high. Please review and resubmit."
    When I confirm
    Then the budget status should change to "Rejected"
    And the Finance Manager should receive a notification with the rejection reason
    And the budget can be edited and resubmitted

  Scenario: View budget status in dashboard
    Given I am logged in as a Finance Manager
    When I navigate to "Finance > Budgets"
    Then I should see all budgets with their status:
      | Cost Center      | FY  | Allocated | Approved | Status   |
      | IT Operations    | 2026 | $500,000 | Yes      | Approved |
      | Marketing Campaign| 2026 | $250,000 | No       | Draft    |
      | R&D Projects     | 2026 | $300,000 | No       | Pending  |
    And I can filter by status (Draft/Pending/Approved/Rejected)

  Scenario: Budget history and versioning
    Given a budget has been edited multiple times
    When I click "View History" on the budget
    Then I should see a list of all changes:
      | Date         | User          | Old Value  | New Value  | Reason        |
      | 2026-01-15   | Finance Mgr   | $400,000   | $500,000   | Increased budget |
      | 2026-01-10   | Finance Mgr   | $300,000   | $400,000   | Initial draft  |
    And I can restore any previous version
```

---

```gherkin
# ============================================
# FEATURE: Budget Adjustment and Re-allocation
# ============================================
Feature: Budget Adjustment and Re-allocation
  As an Organization Finance Manager
  I want to transfer budget between cost centers
  So that I can respond to changing priorities

  Background:
    Given I am logged in as a Finance Manager for "Wako Logistics Ltd"
    And I have the following approved budgets:
      | Cost Center        | Allocated | Spent    | Remaining |
      | IT Operations      | $500,000  | $200,000 | $300,000  |
      | Marketing Campaign | $250,000  | $250,000 | $0        |
      | R&D Projects       | $300,000  | $100,000 | $200,000  |

  Scenario: Transfer budget between cost centers
    Given I navigate to "Finance > Budget Adjustments"
    When I click "Transfer Budget"
    And I fill in:
      | Field               | Value                        |
      | Source Cost Center  | IT Operations                |
      | Target Cost Center  | Marketing Campaign           |
      | Amount              | $50,000.00                   |
      | Reason              | Need to boost marketing spend |
    When I click "Submit for Authorization"
    Then the transfer should be created with status "Pending Authorization"
    And the source budget should show a pending reduction
    And the target budget should show a pending increase
    And both relevant department heads should receive notifications

  Scenario: Dual authorization for transfers
    Given a budget transfer of $50,000 from IT to Marketing is pending
    When Finance Manager 1 logs in and approves the transfer
    Then the transfer status should show "Partially Authorized (1/2)"
    When Finance Manager 2 logs in and also approves the transfer
    Then the transfer status should change to "Authorized"
    And the budgets should be updated:
      | Cost Center        | New Remaining |
      | IT Operations      | $250,000      |
      | Marketing Campaign | $50,000       |
    And a notification should be sent to both managers confirming the transfer

  Scenario: Insufficient source balance validation
    Given I try to transfer $500,000 from IT Operations (remaining: $300,000)
    When I submit the transfer
    Then I should see "Insufficient budget in source cost center. Available: $300,000"
    And the transfer should be blocked

  Scenario: Transfer reason required
    Given I try to transfer $50,000 from IT to Marketing
    When I leave the "Reason" field empty
    And I click "Submit"
    Then I should see "Transfer reason is required for audit purposes"
    And the transfer should be blocked

  Scenario: View transfer history
    Given I navigate to "Finance > Transfer History"
    Then I should see all transfers with details:
      | Date       | Source | Target | Amount | Status     | Authorized By |
      | 2026-06-25 | IT     | Mktg   | $50,000| Authorized | Mgr1, Mgr2   |
      | 2026-06-20 | R&D    | IT     | $25,000| Authorized | Mgr1, Mgr2   |
    And I can export the history to Excel

  Scenario: Transfer budget during fiscal year
    Given I am in fiscal year 2026
    And Q1 has already passed
    When I transfer budget from IT to Marketing
    Then the system should warn "This transfer is happening mid-year. Please ensure the target cost center can utilize the budget in remaining quarters."
    And I must confirm the warning before proceeding
```

---

```gherkin
# ============================================
# FEATURE: Hard Stop Budget Validation
# ============================================
Feature: Hard Stop Budget Validation
  As an Organization Finance Officer
  I want requests blocked if budget is exhausted
  So that we don't overspend

  Background:
    Given I am logged in as an employee for "Wako Logistics Ltd"
    And the following cost center budgets exist:
      | Cost Center        | Allocated | Committed | Available |
      | IT Operations      | $500,000  | $475,000  | $25,000   |
      | Marketing Campaign | $250,000  | $248,000  | $2,000    |
      | R&D Projects       | $300,000  | $100,000  | $200,000  |

  Scenario: Request within available budget
    Given I am creating a new request for IT Operations
    When I enter amount "$10,000"
    And I submit the request
    Then the budget validation should pass (soft check)
    And the request should be submitted for approval
    And the committed amount should increase by $10,000 when approved

  Scenario: Request exceeds available budget (with warning)
    Given I am creating a new request for IT Operations
    When I enter amount "$30,000" (exceeds available by $5,000)
    And I submit the request
    Then I should see a warning "This request exceeds available budget by $5,000. Remaining budget: $25,000"
    And I should have the following options:
      | Option                  | Action                                    |
      | Submit with Override    | Request proceeds to approval with override flag |
      | Reduce Amount           | Return to edit form to reduce amount     |
      | Cancel                  | Abort submission                         |
    When I select "Submit with Override"
    Then the request should be submitted with a "Budget Override" flag
    And the approver should see a warning "This request exceeds budget. Please review carefully."

  Scenario: Hard stop on budget exhaustion
    Given I am creating a new request for Marketing Campaign
    When I enter amount "$5,000" (exceeds available by $3,000)
    And the "Hard Stop" rule is enabled for this cost center
    When I submit the request
    Then I should see "Budget exhausted. Request cannot be submitted."
    And the submit button should be disabled
    And I should see a suggestion "Contact Finance for budget increase or reallocation"

  Scenario: CEO override bypasses hard stop
    Given I am logged in as the CEO of the organization
    When I create a request for Marketing Campaign for $5,000
    And the budget is exhausted
    When I submit with "CEO Override"
    Then the request should be submitted successfully
    And the audit log should record:
      | Field          | Value                        |
      | Action Type    | CEO_OVERRIDE                 |
      | Description    | CEO override of budget exhaust |
      | Metadata       | {"original_budget": "$248,000", "request_amount": "$5,000"} |
    And a notification should be sent to the Finance Manager "CEO override used for budget exhaust"

  Scenario: Budget validation on request editing
    Given I have a pending request for $20,000 against IT Operations
    When I edit the request and increase the amount to $30,000
    And I resubmit
    Then the budget validation should run again
    And if the budget is now insufficient, the warning should be shown

  Scenario: Real-time budget availability display
    Given I am creating a new request
    When I select a cost center
    Then the form should show:
      | Field               | Value                        |
      | Available Budget    | $25,000.00                   |
      | Committed Amount    | $475,000.00                  |
      | Total Allocated     | $500,000.00                  |
    And the available budget should update in real-time as I enter the request amount

  Scenario: Budget validation for multiple requests
    Given two users are simultaneously submitting requests against the same cost center
    When User 1 submits a request for $10,000
    And User 2 submits a request for $8,000
    And the available budget is $15,000
    Then the system should handle concurrent requests using pessimistic locking
    And only one request should be able to commit the budget at a time
    And the second user should see the updated available budget after the first request is processed
```

---

```gherkin
# ============================================
# FEATURE: Budget Utilization Dashboard
# ============================================
Feature: Budget Utilization Dashboard
  As a Department Head
  I want to see my department's burn rate
  So that I can monitor spending and plan accordingly

  Background:
    Given I am logged in as a Department Head for "Wako Logistics Ltd"
    And I have the following budget data for my department:

  Scenario: View budget utilization gauge
    Given I navigate to "Dashboard > Budget Utilization"
    Then I should see a gauge showing:
      | Field                  | Value                        |
      | Department             | IT                           |
      | Total Allocated        | $500,000.00                  |
      | Spent                  | $200,000.00                  |
      | Committed (Pending)    | $50,000.00                   |
      | Remaining              | $250,000.00                  |
      | Utilization %          | 50%                          |
    And the gauge should be color-coded:
      | Utilization | Color       |
      | 0-70%       | Green       |
      | 70-85%      | Yellow      |
      | 85-100%     | Red         |

  Scenario: View encumbered amounts
    Given I am on the budget dashboard
    Then I should see "Encumbered" amounts (approved but not yet disbursed):
      | Field               | Value                        |
      | Approved Requests   | $45,000.00                   |
      | Awaiting Disbursement| $30,000.00                  |
      | Total Encumbered    | $75,000.00                   |
    And the encumbered amount should be included in the utilization calculation

  Scenario: View monthly trend
    Given I am on the budget dashboard
    When I look at the "Monthly Spend Trend" chart
    Then I should see a bar chart showing monthly spending:
      | Month | Spent     |
      | Jan   | $10,000   |
      | Feb   | $15,000   |
      | Mar   | $20,000   |
      | Apr   | $25,000   |
      | May   | $30,000   |
      | Jun   | $35,000   |
    And I should see a projected line showing forecasted spending for the year

  Scenario: View top spending categories
    Given I am on the budget dashboard
    When I look at "Top Spending Categories"
    Then I should see a pie chart of expenses by category:
      | Category     | Amount      |
      | Software     | $80,000     |
      | Hardware     | $60,000     |
      | Travel       | $40,000     |
      | Training     | $20,000     |
    And I can drill down into each category to see transaction details

  Scenario: Filter by cost center
    Given I am on the budget dashboard
    When I select "IT Operations" from the cost center dropdown
    Then the dashboard should update to show only the selected cost center
    And the URL should update with the filter parameter
    And the chart titles should include the cost center name

  Scenario: Budget burn rate alert
    Given I am on the budget dashboard
    And the department's burn rate is above 80% utilization
    Then I should see an alert "Warning: IT budget is at 85% utilization with 6 months remaining"
    And the alert should include a recommended action "Review current commitments and consider requesting additional budget"

  Scenario: Export budget report
    Given I am on the budget dashboard
    When I click "Export Report"
    Then I should see export options:
      | Option          | Value                        |
      | Format          | PDF / Excel                  |
      | Include Charts  | Yes                          |
      | Include Details | Yes                          |
    When I select "PDF" and click "Export"
    Then a PDF report should be generated containing the dashboard data and charts
```

---

# EPIC 6: DISBURSEMENT MANAGEMENT

```gherkin
# ============================================
# FILE: epic-6-disbursement-management.feature
# ============================================

# ============================================
# FEATURE: Initiate Disbursement
# ============================================
Feature: Initiate Disbursement
  As an Organization Finance Officer
  I want to release funds for an approved request
  So that employees can receive their impress funds

  Background:
    Given I am logged in as a Finance Officer for "Wako Logistics Ltd"
    And I have the following approved requests awaiting disbursement:
      | Request Number | Requester   | Amount   | Purpose           | Approved Date |
      | REQ-2026-001   | Amina Hassan  | $5,000   | Team building     | 2026-06-20    |
      | REQ-2026-002   | Bob Johnson | $3,500   | Training          | 2026-06-22    |
      | REQ-2026-003   | Alice Brown | $2,000   | Travel            | 2026-06-24    |

  Scenario: Initiate a full disbursement
    Given I navigate to "Finance > Disbursements"
    When I view the list of approved requests
    And I find request "REQ-2026-001" with status "Approved"
    When I click "Disburse" on the request
    Then I should see the disbursement form
    And the form should show:
      | Field                    | Value                        |
      | Request Number           | REQ-2026-001                 |
      | Requester                | Amina Hassan                   |
      | Approved Amount          | $5,000.00                    |
      | Remaining to Disburse    | $5,000.00                    |
    When I fill in:
      | Field                | Value                        |
      | Amount to Disburse   | $5,000.00                    |
      | Payment Method       | Bank Transfer                |
      | Reference Number     | BT-2026-001                  |
      | Date Disbursed       | 2026-06-25                   |
    And I upload a payment confirmation "payment_confirmation.pdf"
    When I click "Confirm Disbursement"
    Then the disbursement should be created with:
      | Field               | Expected Value               |
      | voucher_number      | IMS-DIS-2026-001             |
      | amount              | $5,000.00                    |
      | payment_method      | Bank_Transfer                |
      | reference_number    | BT-2026-001                  |
      | status              | Paid                         |
    And the request status should change to "Disbursed"
    And I should see "Disbursement initiated successfully"
    And Amina Hassan should receive a notification:
      | Field          | Value                        |
      | Subject        | Funds Disbursed              |
      | Message        | Your request REQ-2026-001 has been disbursed. Amount: $5,000.00 |
      | Voucher Number | IMS-DIS-2026-001             |

  Scenario: Initiate a partial disbursement
    Given I am disbursing request "REQ-2026-002" for $3,500
    When I enter "Amount to Disburse" as "$1,500.00"
    And I fill in the remaining fields
    And I click "Confirm Disbursement"
    Then the disbursement should be created with amount "$1,500.00"
    And the request should show:
      | Field               | Value                        |
      | Total Disbursed     | $1,500.00                    |
      | Remaining Balance   | $2,000.00                    |
      | Status              | Partially_Disbursed          |
    And I should see "Partial disbursement created successfully"
    And the employee should receive a notification "Partial disbursement of $1,500.00 completed"

  Scenario: Complete partial disbursement
    Given request "REQ-2026-002" has a remaining balance of $2,000.00
    When I disburse the remaining $2,000.00
    Then the request status should change to "Fully_Disbursed"
    And the employee should receive a notification "Your request REQ-2026-002 has been fully disbursed"

  Scenario: Initiate multiple disbursements
    Given I select requests "REQ-2026-001", "REQ-2026-002", and "REQ-2026-003"
    When I click "Bulk Disburse"
    And I fill in common details:
      | Field                | Value                        |
      | Payment Method       | Bank Transfer                |
      | Date Disbursed       | 2026-06-25                   |
    And I enter individual amounts (or use full amounts)
    When I click "Confirm All"
    Then all 3 requests should be disbursed
    And 3 vouchers should be generated
    And all 3 requesters should receive notifications

  Scenario: Initiate disbursement with payment confirmation
    Given I am disbursing a request
    When I upload a payment confirmation file "payment_slip.png"
    Then the file should be attached to the disbursement record
    And the file should be stored at "storage/tenants/TEN-00001/disbursements/IMS-DIS-2026-001/slip.png"

  Scenario: Payment method validation
    Given I am initiating a disbursement
    When I leave "Payment Method" empty
    And I click "Confirm Disbursement"
    Then I should see "Payment method is required"
    And the disbursement should be blocked

  Scenario: Amount validation
    Given I am initiating a disbursement
    When I enter "Amount to Disburse" as "$0.00"
    And I click "Confirm Disbursement"
    Then I should see "Amount must be greater than 0"
    And the disbursement should be blocked

  Scenario: Disbursement exceeds approved amount
    Given I am disbursing a request approved for $5,000
    When I enter "Amount to Disburse" as "$6,000.00"
    And I click "Confirm Disbursement"
    Then I should see "Amount exceeds approved amount by $1,000.00"
    And the disbursement should be blocked

  Scenario: Disbursement in different currency
    Given I am disbursing a request for an employee in a different country
    When I enter "Amount to Disburse" in USD
    And the employee's currency is EUR
    Then the system should show the exchange rate and converted amount
    And I should confirm the conversion before proceeding
```

---

```gherkin
# ============================================
# FEATURE: Search and Filter Disbursements
# ============================================
Feature: Search and Filter Disbursements
  As Finance personnel
  I want to search payment history
  So that I can track and reconcile payments

  Background:
    Given I am logged in as a Finance Officer for "Wako Logistics Ltd"
    And I have the following disbursement records:
      | Voucher Number     | Employee    | Amount   | Date       | Status  |
      | IMS-DIS-2026-001   | Amina Hassan  | $5,000   | 2026-06-20 | Paid    |
      | IMS-DIS-2026-002   | Bob Johnson | $3,500   | 2026-06-22 | Paid    |
      | IMS-DIS-2026-003   | Alice Brown | $2,000   | 2026-06-24 | Pending |
      | IMS-DIS-2026-004   | John Mwangi    | $1,500   | 2026-06-25 | Failed  |

  Scenario: Search by voucher number
    Given I navigate to "Finance > Disbursements"
    When I enter "IMS-DIS-2026-001" in the search box
    And I click "Search"
    Then I should see only the disbursement with voucher number "IMS-DIS-2026-001"

  Scenario: Search by employee name
    Given I am on the disbursements page
    When I enter "Jane" in the search box
    And I click "Search"
    Then I should see all disbursements for "Amina Hassan"

  Scenario: Filter by date range
    Given I am on the disbursements page
    When I set date range from "2026-06-20" to "2026-06-23"
    And I click "Apply"
    Then I should see only disbursements between these dates

  Scenario: Filter by status
    Given I am on the disbursements page
    When I select "Pending" from the status dropdown
    And I click "Apply"
    Then I should see only disbursements with status "Pending"

  Scenario: Filter by department
    Given I am on the disbursements page
    When I select "IT" from the department dropdown
    And I click "Apply"
    Then I should see only disbursements for employees in the IT department

  Scenario: Filter by payment method
    Given I am on the disbursements page
    When I select "Bank Transfer" from the payment method dropdown
    And I click "Apply"
    Then I should see only disbursements made via Bank Transfer

  Scenario: Export filtered disbursements to CSV
    Given I have applied filters to the disbursements list
    When I click "Export" and select "CSV"
    Then a CSV file should be downloaded
    And the CSV should contain the filtered disbursement records

  Scenario: View disbursement details
    Given I am on the disbursements page
    When I click on voucher "IMS-DIS-2026-001"
    Then I should see the disbursement details:
      | Field                    | Value                        |
      | Voucher Number           | IMS-DIS-2026-001             |
      | Request Number           | REQ-2026-001                 |
      | Requester                | Amina Hassan                   |
      | Department               | IT                           |
      | Amount                   | $5,000.00                    |
      | Payment Method           | Bank Transfer                |
      | Reference Number         | BT-2026-001                  |
      | Date Disbursed           | 2026-06-20                   |
      | Status                   | Paid                         |
      | Payment Confirmation     | [Link to file]               |
      | Action History           | [Timeline of actions]        |

  Scenario: Reconcile disbursement
    Given I am viewing a disbursement with status "Paid"
    When I click "Mark as Reconciled"
    And I enter reconciliation notes "Bank statement matches"
    Then the status should change to "Reconciled"
    And the reconciliation timestamp should be recorded
```

---

# EPIC 7: IMPRESS RETIREMENT

```gherkin
# ============================================
# FILE: epic-7-impress-retirement.feature
# ============================================

# ============================================
# FEATURE: Submit Retirement
# ============================================
Feature: Submit Retirement
  As an Employee
  I want to retire the funds I received
  So that I can account for the money spent

  Background:
    Given I am logged in as "Amina Hassan" for "Wako Logistics Ltd"
    And I have the following disbursed requests:
      | Request Number | Amount   | Disbursed Date | Purpose          |
      | REQ-2026-001   | $5,000   | 2026-06-20     | Team building    |
      | REQ-2026-002   | $3,500   | 2026-06-22     | Training course  |

  Scenario: Submit full retirement with expenses
    Given I navigate to "My Requests"
    And I find request "REQ-2026-001" with status "Disbursed"
    When I click "Retire"
    Then I should see the retirement form
    When I fill in:
      | Field                | Value                        |
      | Total Spent          | $5,000.00                    |
      | Unspent Balance      | $0.00                        |
    And I add expense line items:
      | Date       | Vendor          | Description         | Amount   |
      | 2026-06-21 | Event Center    | Venue rental        | $3,000   |
      | 2026-06-21 | Catering Co     | Food and beverages  | $1,500   |
      | 2026-06-21 | Print Shop      | Materials           | $500     |
    And I upload receipts for each line item:
      | Line Item | Receipt File         |
      | 1         | venue_receipt.pdf    |
      | 2         | catering_receipt.pdf |
      | 3         | materials_receipt.pdf|
    When I click "Submit Retirement"
    Then the retirement should be created with status "Pending"
    And I should see "Retirement submitted successfully"
    And the request status should change to "Retirement_Pending"
    And the Finance Officer should receive a notification "Amina Hassan has submitted retirement for REQ-2026-001"

  Scenario: Submit retirement with unspent balance
    Given I am retiring request "REQ-2026-001" for $5,000
    When I fill in:
      | Field                | Value                        |
      | Total Spent          | $4,500.00                    |
      | Unspent Balance      | $500.00                      |
    And I add expense line items totaling $4,500
    When I submit
    Then the retirement should show "Refund Due: $500.00"
    And I should see a message "Please return $500.00 to the cashier"

  Scenario: Upload receipts for retirement
    Given I am submitting a retirement
    When I upload receipts in the following formats:
      | File Name         | Format | Status        |
      | receipt1.pdf     | PDF    | Uploaded      |
      | receipt2.jpg     | JPG    | Uploaded      |
      | receipt3.png     | PNG    | Uploaded      |
      | receipt4.doc     | DOC    | Rejected      |
    Then I should see a message "Receipt1.pdf, receipt2.jpg, receipt3.png uploaded successfully"
    And I should see "receipt4.doc cannot be uploaded. Allowed formats: PDF, JPG, PNG"

  Scenario: Validate total spent matches line items
    Given I am submitting a retirement
    When I enter Total Spent as "$5,000.00"
    And I add expense line items totaling $4,500
    When I submit
    Then I should see "Total spent ($5,000.00) does not match sum of line items ($4,500.00)"
    And the retirement should be blocked

  Scenario: Validate unspent balance calculation
    Given I am retiring a request for $5,000
    When I enter Total Spent as "$4,500.00"
    And I enter Unspent Balance as "$300.00"
    When I submit
    Then I should see "Unspent balance should be $500.00 (Disbursed $5,000 - Spent $4,500)"
    And the retirement should be blocked

  Scenario: Save retirement as draft
    Given I am submitting a retirement
    When I partially fill the form:
      | Field                | Value                        |
      | Total Spent          | $5,000.00                    |
      | Unspent Balance      | $0.00                        |
    And I add one expense line item
    When I click "Save as Draft"
    Then the retirement should be saved with status "Draft"
    And I can return later to complete it

  Scenario: Edit retirement draft
    Given I have a retirement draft for REQ-2026-001
    When I open the draft
    Then I can edit all fields
    And I can add, edit, or remove line items
    And I can add or remove receipts
    When I click "Submit Retirement"
    Then the retirement should be submitted

  Scenario: Retirement timeline visibility
    Given I have submitted a retirement
    When I view the request details
    Then I should see a retirement status bar:
      | Status         | Timestamp          | Note                         |
      | Submitted      | 2026-06-25 10:30   | Retirement submitted          |
      | Under Review   | 2026-06-26 09:00   | Finance Officer is reviewing  |
      | Approved       | 2026-06-27 14:00   | Retirement approved           |
      | Closed         | 2026-06-28 10:00   | Fully retired                 |
```

---

```gherkin
# ============================================
# FEATURE: Review and Approve Retirement
# ============================================
Feature: Review and Approve Retirement
  As an Organization Finance Officer
  I want to verify receipts and expenses
  So that I can ensure proper use of funds

  Background:
    Given I am logged in as a Finance Officer for "Wako Logistics Ltd"
    And I have pending retirements:
      | Request Number | Employee    | Amount   | Status              | Submitted Date |
      | REQ-2026-001   | Amina Hassan  | $5,000   | Retirement_Pending  | 2026-06-25     |
      | REQ-2026-002   | Bob Johnson | $3,500   | Retirement_Pending  | 2026-06-26     |

  Scenario: View pending retirements
    Given I navigate to "Finance > Retirement Review"
    Then I should see a list of pending retirements:
      | Request Number | Employee    | Amount   | Submitted Date | Actions        |
      | REQ-2026-001   | Amina Hassan  | $5,000   | 2026-06-25     | Review         |
      | REQ-2026-002   | Bob Johnson | $3,500   | 2026-06-26     | Review         |

  Scenario: Review retirement details
    Given I click "Review" on REQ-2026-001
    Then I should see all retirement details:
      | Field                    | Value                        |
      | Request Number           | REQ-2026-001                 |
      | Employee                 | Amina Hassan                   |
      | Department               | IT                           |
      | Disbursed Amount         | $5,000.00                    |
      | Total Spent              | $5,000.00                    |
      | Unspent Balance          | $0.00                        |
      | Expense Line Items       | [List of line items]         |
      | Receipts                 | [Preview links]              |
    And I can preview each receipt by clicking on it

  Scenario: Approve full retirement
    Given I am reviewing REQ-2026-001
    When I verify all receipts match the expenses
    And I click "Approve Retirement"
    And I enter approval note "All receipts verified. Retirement approved."
    When I confirm
    Then the retirement status should change to "Approved"
    And the request status should change to "Fully_Retired"
    And Amina Hassan should receive a notification "Your retirement for REQ-2026-001 has been approved"
    And the audit log should record the approval

  Scenario: Request clarification for missing receipts
    Given I am reviewing REQ-2026-001
    When I notice a missing receipt for line item "Transportation"
    And I click "Request Clarification"
    And I enter note "Please provide receipt for transportation expense ($200)"
    When I confirm
    Then the retirement status should change to "Clarification_Requested"
    And Amina Hassan should receive a notification "Clarification needed for your retirement. Please provide additional documentation."
    And Amina Hassan can upload the missing receipt and resubmit

  Scenario: Reject specific line items
    Given I am reviewing REQ-2026-001
    When I see an expense "Team dinner ($500)" that is not allowed under the policy
    And I click "Reject Line Item" on that expense
    And I enter reason "Team dinners are not covered under impress policy"
    When I confirm
    Then the line item should be marked as "Rejected"
    And the total approved amount should be reduced to $4,500
    And Amina Hassan should receive a notification explaining the rejection

  Scenario: Partial approval of retirement
    Given I am reviewing REQ-2026-001
    When I approve 3 line items ($3,000) and reject 2 line items ($2,000)
    Then the retirement should show "Partially Approved"
    And the approved amount should be $3,000
    And Amina Hassan should receive a notification with the approved and rejected amounts

  Scenario: Flagging suspicious expenses
    Given I am reviewing REQ-2026-001
    When I notice a receipt that appears to be altered
    And I click "Flag as Suspicious"
    And I enter reason "Receipt appears to be digitally altered"
    Then the retirement should be flagged for investigation
    And the compliance team should receive a notification
    And Amina Hassan should receive a notification "Your retirement is under review"

  Scenario: Bulk approve retirements
    Given I select 5 pending retirements
    When I click "Bulk Approve"
    And I enter approval note "All receipts verified"
    When I confirm
    Then all 5 retirements should be approved
    And all employees should receive notifications
    And each approval should be logged individually

  Scenario: Retirement approval with unspent balance refund
    Given I am reviewing a retirement with unspent balance of $500
    When I approve the retirement
    Then I should see a prompt "Please confirm unspent balance has been refunded"
    When I enter "Refund Date: 2026-06-28"
    And I confirm
    Then the retirement should be fully approved
    And the request should show "Unspent balance refunded: $500 on 2026-06-28"
```

---

```gherkin
# ============================================
# FEATURE: Retirement Due Alerts
# ============================================
Feature: Retirement Due Alerts
  As an Organization Finance Manager
  I want to flag overdue retirements
  So that I can ensure timely accountability

  Background:
    Given I am logged in as a Finance Manager for "Wako Logistics Ltd"
    And the retirement period is configured as 14 days
    And I have the following disbursed requests:
      | Request Number | Employee    | Disbursed Date | Retirement Status |
      | REQ-2026-001   | Amina Hassan  | 2026-06-01     | Overdue           |
      | REQ-2026-002   | Bob Johnson | 2026-06-10     | Due in 5 days     |
      | REQ-2026-003   | Alice Brown | 2026-06-20     | Due in 15 days    |

  Scenario: View overdue retirements
    Given I navigate to "Finance > Overdue Retirements"
    Then I should see a list of overdue retirements:
      | Request Number | Employee    | Disbursed Date | Days Overdue |
      | REQ-2026-001   | Amina Hassan  | 2026-06-01     | 10 days      |
    And I should see a red badge "OVERDUE"

  Scenario: Daily reminder emails for upcoming retirements
    Given the daily retirement check cron job runs
    When there is a request (REQ-2026-002) due in 5 days
    Then Bob Johnson should receive an email:
      | Subject        | Reminder: Retirement Due in 5 Days |
      | Content        | Please submit your retirement for REQ-2026-002. Due date: 2026-06-24 |
      | Link           | [Link to submit retirement] |
    And Bob Johnson should receive in-app notification

  Scenario: Daily reminder emails for overdue retirements
    Given the daily retirement check cron job runs
    When there is an overdue request (REQ-2026-001)
    Then Amina Hassan should receive an urgent email:
      | Subject        | URGENT: Retirement is Overdue |
      | Content        | Your retirement for REQ-2026-001 is overdue. Please submit immediately. |
      | Days Overdue   | 10 days                       |
      | Actions        | Submit retirement or request extension |
    And the Finance Manager should receive a notification

  Scenario: Overdue retirements report
    Given I navigate to "Reports > Overdue Retirements"
    When I generate a report
    Then I should see:
      | Request Number | Employee    | Department | Days Overdue | Amount   |
      | REQ-2026-001   | Amina Hassan  | IT         | 10           | $5,000   |
      | REQ-2026-004   | John Mwangi    | Marketing  | 5            | $3,000   |
    And I can export the report to Excel or PDF

  Scenario: Escalation for chronic overdue retirements
    Given an employee has overdue retirements more than 3 times
    When the system identifies the pattern
    Then a notification should be sent to the HR department
    And a flag should be added to the employee's record "High Risk - Overdue Retirements"

  Scenario: Request retirement extension
    Given an employee has an upcoming retirement due in 3 days
    When they click "Request Extension"
    And they enter reason "Waiting for final invoice from vendor"
    And they select new due date "2026-07-10"
    When they submit
    Then the request should go to the Finance Manager for approval
    And if approved, the new due date should be updated
    And the audit log should record the extension

  Scenario: Auto-close retired requests
    Given a retirement has been approved
    When 30 days pass after approval
    Then the request status should automatically change to "Closed"
    And the request should be archived for reporting purposes
```

---

# EPIC 8: NOTIFICATIONS & ALERTS

```gherkin
# ============================================
# FILE: epic-8-notifications.feature
# ============================================

# ============================================
# FEATURE: In-App Notification Center
# ============================================
Feature: In-App Notification Center
  As a user
  I want to see alerts when I log in
  So that I can stay informed about actions requiring my attention

  Background:
    Given I am logged in as "John Mwangi" for "Wako Logistics Ltd"
    And I have the following notifications:
      | ID  | Title                        | Message                      | Read Status |
      | 1   | Request Approved             | Your request REQ-2026-001... | Unread      |
      | 2   | New Request Pending Approval | Amina Hassan submitted...     | Unread      |
      | 3   | Budget Alert                 | Marketing budget at 85%...  | Read        |

  Scenario: View notification bell icon with badge
    Given I am on the dashboard
    Then I should see a bell icon in the navigation bar
    And the bell icon should display a red badge with "2" (unread count)

  Scenario: Click bell icon to see dropdown
    When I click the bell icon
    Then a dropdown should appear showing the 5 most recent notifications
    And each notification should show:
      | Field       | Description                           |
      | Title       | Request Approved                     |
      | Message     | Your request REQ-2026-001 has been... |
      | Timestamp   | 2 hours ago                          |
      | Status      | Unread (blue dot) / Read (no dot)    |

  Scenario: Click notification to navigate
    When I click on notification "Request Approved"
    Then I should be redirected to the request details page for REQ-2026-001
    And the notification should be marked as read

  Scenario: View all notifications page
    When I click "View All" at the bottom of the dropdown
    Then I should be redirected to "https://app.ims.wako.africa/notifications"
    And I should see a full list of notifications with pagination
    And I should see filters:
      | Filter        | Options                              |
      | Status        | All / Read / Unread                  |
      | Type          | All / Approvals / Budget / System    |
      | Date Range    | Last 7 days / Last 30 days / Custom  |

  Scenario: Mark all notifications as read
    Given I am on the notifications page
    When I click "Mark All as Read"
    Then all notifications should be marked as read
    And the unread badge should disappear
    And I should see "All notifications marked as read"

  Scenario: Mark individual notification as read
    Given I am on the notifications page
    When I click the "Mark as Read" button on a notification
    Then that notification should be marked as read
    And the blue dot should disappear

  Scenario: Delete notification
    Given I am on the notifications page
    When I click the "Delete" button on a notification
    Then the notification should be removed from the list
    And I should see "Notification deleted"

  Scenario: Bulk delete notifications
    Given I am on the notifications page
    When I select multiple notifications using checkboxes
    And I click "Delete Selected"
    Then all selected notifications should be deleted
    And I should see "5 notifications deleted"

  Scenario: Notification retention policy
    Given I have notifications older than 30 days
    When the weekly cleanup cron job runs
    Then notifications older than 30 days should be automatically deleted
    And the user should receive a summary email "Your notifications have been cleaned up"

  Scenario: Real-time notification updates
    Given I am logged in and the notification page is open
    When a new notification is generated (e.g., a new request is submitted)
    Then the notification should appear automatically without page refresh
    And the bell badge should update in real-time
    And I should see a toast notification "New notification: Request submitted"
```

---

```gherkin
# ============================================
# FEATURE: Email Notification Templates
# ============================================
Feature: Email Notification Templates
  As a System Admin
  I want to configure email content
  So that I can customize communication to match our brand

  Background:
    Given I am logged in as a System Admin for "Wako Logistics Ltd"
    And I am on the "Email Templates" page

  Scenario: View list of email templates
    Given I navigate to "Settings > Email Templates"
    Then I should see a list of templates:
      | Template Name           | Description                       | Last Modified |
      | Request Submission      | Email sent to approvers           | 2026-06-20    |
      | Request Approval        | Email sent to requester           | 2026-06-20    |
      | Request Rejection       | Email sent to requester           | 2026-06-20    |
      | Retirement Due Reminder | Email sent for overdue retirements| 2026-06-20    |
      | Welcome Email           | Email sent to new users           | 2026-06-20    |

  Scenario: Edit email template
    Given I click "Edit" on the "Request Submission" template
    Then I should see the template editor with:
      | Field        | Value                                    |
      | Subject      | New Impress Request - {{request_number}} |
      | Body (HTML)  | <html>...</html>                        |
      | Variables    | List of available placeholders           |
    When I modify the email body to include the company logo
    And I add a personalized message
    And I click "Preview"
    Then I should see a preview of the email with sample data
    When I click "Save"
    Then the template should be saved

  Scenario: Available placeholders for templates
    Given I am editing a template
    Then I should see the following placeholders available:
      | Placeholder            | Description                        |
      | {{requester_name}}     | Full name of the requester         |
      | {{requester_email}}    | Email of the requester             |
      | {{request_number}}     | Unique request number              |
      | {{amount}}             | Request amount formatted           |
      | {{purpose}}            | Purpose of the request             |
      | {{department}}         | Department name                    |
      | {{approval_link}}      | Link to approve/reject             |
      | {{dashboard_link}}     | Link to user dashboard             |
      | {{support_email}}      | Support contact email              |
      | {{organization_name}}  | Organization name                  |
      | {{company_logo}}       | Company logo URL                   |

  Scenario: Template variables validation
    Given I am editing a template
    When I use an invalid placeholder "{{invalid_var}}"
    And I click "Save"
    Then I should see a warning "Invalid placeholder detected: {{invalid_var}}"
    And I should be prompted to fix it before saving

  Scenario: Reset template to default
    Given I have customized the template
    When I click "Reset to Default"
    Then a confirmation modal should appear "This will reset the template to default. Are you sure?"
    When I confirm
    Then the template should be reset to the system default

  Scenario: Test email delivery
    Given I am viewing a template
    When I click "Send Test Email"
    And I enter an email address "test@acme.com"
    And I click "Send"
    Then a test email should be sent to test@acme.com
    And I should see "Test email sent successfully"

  Scenario: Email template version history
    Given I have edited the template multiple times
    When I click "View History"
    Then I should see a list of all versions:
      | Version | Date       | User        | Changes         |
      | 3       | 2026-06-25 | System Admin | Updated logo   |
      | 2       | 2026-06-20 | System Admin | Changed subject|
      | 1       | 2026-06-15 | System Admin | Initial setup  |
    And I can restore any previous version
```

---

# EPIC 9: REPORTING & ANALYTICS

```gherkin
# ============================================
# FILE: epic-9-reporting.feature
# ============================================

# ============================================
# FEATURE: Generate Monthly Impress Report
# ============================================
Feature: Generate Monthly Impress Report
  As a Department Head
  I want a monthly summary report
  So that I can track department spending

  Background:
    Given I am logged in as a Department Head for "Wako Logistics Ltd"
    And I have the following data for June 2026:
      | Metric                  | Value        |
      | Total Requested         | $125,000     |
      | Total Approved          | $100,000     |
      | Total Disbursed         | $85,000      |
      | Total Retired           | $75,000      |
      | Outstanding             | $10,000      |

  Scenario: Generate report for current month
    Given I navigate to "Reports > Monthly Report"
    When I select:
      | Field        | Value       |
      | Month        | June        |
      | Year         | 2026        |
      | Department   | IT          |
    When I click "Generate Report"
    Then I should see a report with:
      | Section                  | Content                          |
      | Header                   | Monthly Impress Report - IT Dept |
      | Period                   | June 2026                        |
      | Summary Card             | Total Requested: $125,000        |
      | Summary Card             | Total Approved: $100,000         |
      | Summary Card             | Total Disbursed: $85,000         |
      | Summary Card             | Total Retired: $75,000           |
      | Chart                    | Bar chart of monthly trends      |
      | Details Table            | List of all requests             |

  Scenario: Export report as Excel
    Given I have generated the monthly report
    When I click "Export" and select "Excel (.xlsx)"
    Then an Excel file should be downloaded
    And the Excel should contain:
      | Sheet Name   | Content                         |
      | Summary      | Summary metrics and charts      |
      | Details      | Full list of requests           |
      | Breakdown    | By department / by cost center  |

  Scenario: Export report as PDF
    Given I have generated the monthly report
    When I click "Export" and select "PDF"
    Then a PDF file should be downloaded
    And the PDF should include:
      | Element      | Content                         |
      | Header       | Company logo                    |
      | Title        | Monthly Impress Report          |
      | Metrics      | Summary cards                   |
      | Charts       | Embedded charts                 |
      | Footer       | Page numbers, generated date    |

  Scenario: Compare month-over-month
    Given I have generated the June 2026 report
    When I click "Compare with Previous Month"
    Then I should see a comparison:
      | Metric        | May 2026  | June 2026 | Change    |
      | Requested     | $110,000  | $125,000  | +13.6%    |
      | Approved      | $95,000   | $100,000  | +5.3%     |
      | Disbursed     | $80,000   | $85,000   | +6.25%    |
    And I should see a trend chart showing the last 6 months

  Scenario: Department-specific report
    Given I am a Department Head for IT
    When I generate the report
    Then I should only see data for IT department
    And I should NOT see data for Marketing or Finance departments

  Scenario: Schedule automatic reports
    Given I am on the monthly report page
    When I click "Schedule Report"
    And I fill in:
      | Field        | Value                        |
      | Frequency    | Monthly                      |
      | Day of Month | 1st                          |
      | Recipients   | head@it.acme.com             |
      | Format       | PDF                          |
    When I click "Save Schedule"
    Then the report should be automatically sent on the 1st of every month
    And I should see "Report scheduled successfully"

  Scenario: Drill down into report details
    Given I am viewing the monthly report
    When I click on the "Total Disbursed" amount
    Then I should see a detailed breakdown of all disbursements for the month
    And I can view individual transaction details

  Scenario: Report data accuracy validation
    Given I have generated the monthly report
    Then the data should match the actual transactions in the system
    And the totals should be verified against the database
    And the report should show "Generated on: 2026-06-25 10:30 UTC"
    And the report should show "Data as of: 2026-06-24 23:59:59 UTC"
```

---

```gherkin
# ============================================
# FEATURE: Executive KPI Dashboard
# ============================================
Feature: Executive KPI Dashboard
  As an Organization CFO
  I want to see high-level metrics
  So that I can monitor financial health

  Background:
    Given I am logged in as the CFO for "Wako Logistics Ltd"
    And I am on the Executive Dashboard

  Scenario: View KPI summary cards
    Given I am on the Executive Dashboard
    Then I should see the following KPI cards:
      | KPI                        | Description                    |
      | Active Impress             | Total Disbursed - Retired      |
      | Average Approval Time      | Hours from submit to approval  |
      | Total Requests This Month  | Count of requests             |
      | Total Disbursed This Month | Sum of disbursed amount       |
      | Budget Utilization         | Overall organization %        |
    And each KPI should show:
      | Field        | Value                         |
      | Current Value| $250,000.00                   |
      | Trend        | Up 5% from last month         |
      | Status       | On Track / Warning / Critical |

  Scenario: View top spenders
    Given I am on the Executive Dashboard
    When I scroll to "Top 5 Spenders"
    Then I should see:
      | Department   | Total Spent | % of Budget |
      | IT           | $450,000    | 90%         |
      | Marketing    | $380,000    | 76%         |
      | Operations   | $320,000    | 64%         |
      | R&D          | $280,000    | 56%         |
      | Finance      | $180,000    | 36%         |
    And I can expand to see the top 10 or top 20

  Scenario: View requests by status distribution
    Given I am on the Executive Dashboard
    When I look at the "Requests by Status" chart
    Then I should see a bar chart or pie chart:
      | Status       | Count  | Percentage |
      | Draft        | 15     | 15%        |
      | Pending      | 20     | 20%        |
      | Approved     | 30     | 30%        |
      | Disbursed    | 25     | 25%        |
      | Retired      | 10     | 10%        |
    And I can click on any status to see the detailed list

  Scenario: View budget utilization over time
    Given I am on the Executive Dashboard
    When I look at the "Budget Utilization" chart
    Then I should see a line chart showing:
      | X-Axis  | Y-Axis                    |
      | Months  | Budget Utilization %      |
    And I should see the target line at 80%
    And I should see alerts when utilization exceeds 80%

  Scenario: View real-time approval metrics
    Given I am on the Executive Dashboard
    When I look at the "Approval Metrics" section
    Then I should see:
      | Metric                    | Value        |
      | Average Approval Time     | 8.5 hours    |
      | Fastest Approval          | 1.2 hours    |
      | Slowest Approval          | 48 hours     |
      | Requests Approved Today   | 12           |
      | Requests Rejected Today   | 3            |
    And I can view the breakdown by department

  Scenario: Dashboard auto-refresh
    Given I am on the Executive Dashboard
    Then the dashboard should auto-refresh every 5 minutes
    And I should see "Last updated: 10:35 AM"
    And I can manually refresh by clicking the refresh button

  Scenario: Dashboard filters
    Given I am on the Executive Dashboard
    When I apply filters:
      | Field        | Value           |
      | Department   | IT              |
      | Date Range   | Last 6 months   |
    Then all metrics should update to show only IT department data for the last 6 months
    And the URL should update with the filter parameters
```

---

# EPIC 10: AUDIT & COMPLIANCE

```gherkin
# ============================================
# FILE: epic-10-audit-compliance.feature
# ============================================

# ============================================
# FEATURE: System Audit Trail
# ============================================
Feature: System Audit Trail
  As an Auditor
  I want to view the full history of a request
  So that I can ensure transparency and compliance

  Background:
    Given I am logged in as an Auditor for "Wako Logistics Ltd"
    And I am viewing request "REQ-2026-001"

  Scenario: View complete request history
    Given I am on the request details page
    When I click the "History" tab
    Then I should see a timeline of all actions:
      | Timestamp          | User        | Action     | Changes                  |
      | 2026-06-20 09:00   | Amina Hassan  | CREATED    | Draft created            |
      | 2026-06-20 10:30   | Amina Hassan  | UPDATED    | Amount $4,500 → $5,000   |
      | 2026-06-20 11:00   | Amina Hassan  | SUBMITTED  | Request submitted        |
      | 2026-06-20 14:00   | John Mwangi    | APPROVED   | Level 1 approved         |
      | 2026-06-20 16:00   | Sarah Smith | APPROVED   | Level 2 approved         |
      | 2026-06-21 09:00   | Finance     | DISBURSED  | Amount $5,000 disbursed  |
      | 2026-06-25 10:30   | Amina Hassan  | RETIRED    | Retirement submitted     |
      | 2026-06-25 14:00   | Finance     | APPROVED   | Retirement approved      |

  Scenario: View detailed change information
    Given I am viewing the history timeline
    When I click on a specific action (e.g., "UPDATED")
    Then I should see the detailed changes:
      | Field     | Old Value    | New Value    |
      | Purpose   | Team lunch   | Team building|
      | Amount    | $4,500.00    | $5,000.00    |
      | Cost Center| CC-002      | CC-001       |

  Scenario: Filter audit log by action type
    Given I am viewing the history page
    When I select filter "APPROVED" from the action type dropdown
    Then I should see only approval actions
    And the timeline should show only the approval events

  Scenario: Filter audit log by date range
    Given I am viewing the history page
    When I set date range from "2026-06-20" to "2026-06-21"
    Then I should see only actions within that date range

  Scenario: Export audit log
    Given I am viewing the history page
    When I click "Export"
    And I select "PDF"
    Then a PDF report should be generated showing the complete audit trail
    And the PDF should be timestamped and include the auditor's name

  Scenario: Verify audit log immutability
    Given I am viewing the history page
    When I look for edit/delete buttons
    Then I should NOT see any edit or delete options
    And I should see a message "Audit logs are immutable and cannot be modified"

  Scenario: Search audit log by keyword
    Given I am viewing the history page
    When I enter "amount" in the search box
    Then I should see all actions related to amount changes

  Scenario: Audit log for deleted requests
    Given a request has been deleted (soft delete)
    When I view the audit log
    Then I should see the delete action:
      | Timestamp | User        | Action | Details              |
      | 2026-06-25 | Admin       | DELETED | Request soft-deleted |
      | Metadata   | {"reason": "Duplicate request"} |

  Scenario: Audit log for user changes
    Given an admin changes a user's role from "Employee" to "Manager"
    When I view the user's audit log
    Then I should see:
      | Field          | Old Value      | New Value     |
      | Role           | Employee       | Manager       |
      | Changed By     | Admin          |               |
      | Timestamp      | 2026-06-25 10:30 |               |

  Scenario: Compliance report generation
    Given I am viewing the audit log for a date range
    When I click "Generate Compliance Report"
    Then a report should be generated containing:
      | Section           | Content                          |
      | Executive Summary | High-level audit findings        |
      | Request Summary   | All requests and approvals       |
      | User Activity     | All user actions                 |
      | Anomalies         | Any suspicious activities flagged |
      | Recommendations   | Suggested improvements           |
```

---

```gherkin
# ============================================
# FEATURE: User Activity Log
# ============================================
Feature: User Activity Log
  As an Auditor
  I want to see all system logins and actions
  So that I can track user behavior

  Background:
    Given I am logged in as an Auditor for "Wako Logistics Ltd"
    And I am on the "User Activity" page

  Scenario: View all user activities
    Given I am on the User Activity page
    Then I should see a table with:
      | Column        | Description                         |
      | Timestamp     | Date and time of action            |
      | User          | User who performed the action      |
      | Action Type   | Login, Logout, View, Edit, Create  |
      | IP Address    | Source IP address                  |
      | User Agent    | Browser/device info                |
      | Details       | Additional information             |
      | Status        | Success / Failed                   |

  Scenario: Filter by user
    Given I am on the User Activity page
    When I select "Amina Hassan" from the user dropdown
    And I click "Apply"
    Then I should see only Amina Hassan's activities

  Scenario: Filter by IP address
    Given I am on the User Activity page
    When I enter "192.168.1.100" in the IP address filter
    And I click "Apply"
    Then I should see all activities from that IP address

  Scenario: Filter by action type
    Given I am on the User Activity page
    When I select "LOGIN" from the action type dropdown
    And I click "Apply"
    Then I should see only login events

  Scenario: Detect suspicious activity
    Given a user has failed login attempts from 5 different IP addresses
    When the system identifies this pattern
    Then it should flag the user account as "Suspicious"
    And a notification should be sent to the Security Admin
    And the user account should be temporarily locked

  Scenario: Export user activity log
    Given I am on the User Activity page
    When I apply filters and click "Export"
    And I select "Excel"
    Then an Excel file should be downloaded with the filtered activities

  Scenario: User activity retention (7 years)
    Given I try to view user activity logs older than 7 years
    Then I should see "Data older than 7 years is archived"
    And I can request access to archived data

  Scenario: Real-time user activity monitoring
    Given I am on the User Activity page
    And I have enabled "Live Monitoring"
    When a user performs any action
    Then the activity should appear in real-time on the page
    And the new entry should be highlighted

  Scenario: Session tracking
    Given I am viewing user activity
    When I view a user's session details
    Then I should see:
      | Field              | Value                        |
      | Session Start      | 2026-06-25 08:00:00 UTC      |
      | Session End        | 2026-06-25 12:30:00 UTC      |
      | Duration           | 4.5 hours                    |
      | Number of Actions  | 25                           |
      | IP Address         | 192.168.1.100                |
      | Location (GeoIP)   | New York, USA                |
```

---
