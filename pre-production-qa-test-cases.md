# Pre-Production QA Test Plan and Test Cases

**Document type:** Release Readiness / QA Test Plan\
**Applies to:** Web applications, Android applications, and iOS
applications\
**Status:** Reusable template\
**Version:** 1.0

------------------------------------------------------------------------

## 1. Purpose

This document defines a reusable set of test cases and release checks to
run before deploying a web or mobile application to production.

The goal is to verify that the application:

-   Meets functional and business requirements.
-   Protects user accounts and data.
-   Works across supported browsers, devices, and operating-system
    versions.
-   Performs acceptably under expected workloads.
-   Handles failures, interruptions, and poor network conditions safely.
-   Can be deployed, monitored, and rolled back reliably.

This is a baseline. Tailor it to the product, architecture, data
sensitivity, integrations, supported platforms, and business risks. Not
every test applies to every application; mark non-applicable cases as
**N/A** with a reason.

## 2. Test execution rules

### 2.1 Test case status

Use one of these statuses for every executed case:

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  Not Run                             Test has not yet been executed.

  Pass                                Actual result matches the expected
                                      result.

  Fail                                Actual result does not match the
                                      expected result.

  Blocked                             Test cannot proceed because of an
                                      environment, dependency, or
                                      prerequisite issue.

  N/A                                 Test does not apply; record the
                                      reason.
  -----------------------------------------------------------------------

### 2.2 Defect severity

  ------------------------------------------------------------------------
  Severity                Description              Release guidance
  ----------------------- ------------------------ -----------------------
  P0 -- Critical          Data loss/corruption,    Block release.
                          major security exposure, 
                          production-wide outage,  
                          or critical business     
                          operation unavailable.   

  P1 -- High              Core journey broken,     Block release.
                          widespread failure,      
                          payment/authentication   
                          failure, or serious      
                          access-control defect.   

  P2 -- Medium            Important but limited    Fix or obtain
                          feature issue with a     documented risk
                          viable workaround.       acceptance.

  P3 -- Low               Cosmetic or low-impact   May release with an
                          issue.                   owner and follow-up
                                                   plan.
  ------------------------------------------------------------------------

Severity and priority are not identical. Severity describes impact;
priority describes urgency.

### 2.3 Evidence to capture

For each test, record:

-   Test case ID and title.
-   Build/version and environment.
-   Date, tester, and device/browser details.
-   Preconditions and test data (do not include real passwords or
    secrets).
-   Actual result and status.
-   Screenshot, screen recording, logs, request/response IDs, or other
    evidence where useful.
-   Defect/ticket ID for failures.
-   Retest result and date.

### 2.4 Environment separation

Use separate development, staging/QA, and production environments where
practical. Staging should be production-like without exposing real
customer data. Use test accounts, sandbox payment credentials, synthetic
data, and controlled integrations.

------------------------------------------------------------------------

## 3. Functional testing

Verify that features behave according to approved requirements and
acceptance criteria.

  ---------------------------------------------------------------------------------------------
  ID             Test case        Steps / scenario        Expected result        Priority
  -------------- ---------------- ----------------------- ---------------------- --------------
  FUNC-001       Registration     Register using valid,   Account is created and P1
                 with valid       unique details.         the expected           
                 details                                  confirmation is        
                                                          shown/sent.            

  FUNC-002       Registration     Submit missing,         Clear validation is    P1
                 with invalid     malformed, or           shown; invalid account 
                 details          out-of-range fields.    is not created.        

  FUNC-003       Duplicate        Register with an        Duplicate is rejected  P1
                 registration     already-used unique     safely; existing       
                                  identifier.             account is unchanged.  

  FUNC-004       Login with valid Sign in using an active User is authenticated  P1
                 credentials      test account.           and directed to the    
                                                          correct page.          

  FUNC-005       Login with       Submit an incorrect     Access is denied       P1
                 invalid          password or identifier. without revealing      
                 credentials                              sensitive account      
                                                          information.           

  FUNC-006       Logout           Log out and try to      Session is ended and   P1
                                  revisit a protected     protected content      
                                  page.                   requires               
                                                          authentication.        

  FUNC-007       Password reset   Request reset, use a    Reset succeeds once;   P1
                                  valid reset link/token, expired or reused      
                                  and set a new password. tokens are rejected.   

  FUNC-008       Required-field   Submit forms with       Required fields are    P1
                 validation       required fields empty.  identified; no invalid 
                                                          submission is saved.   

  FUNC-009       Field boundary   Test minimum, maximum,  Only permitted values  P2
                 validation       and                     are accepted; messages 
                                  just-outside-boundary   are understandable.    
                                  values.                                        

  FUNC-010       Create, view,    Perform supported CRUD  Changes persist and    P1
                 update, delete   operations on a test    the UI reflects the    
                                  record.                 correct state.         

  FUNC-011       Search           Search exact, partial,  Relevant results are   P2
                                  mixed-case, and         returned; no-match     
                                  no-match terms.         state is clear.        

  FUNC-012       Filter and sort  Apply multiple filters  Results match the      P2
                                  and sort directions.    selected filters and   
                                                          ordering.              

  FUNC-013       Pagination       Move between pages and  No records are skipped P2
                                  change page size.       or duplicated; counts  
                                                          remain correct.        

  FUNC-014       File upload      Upload an allowed file  File is accepted,      P2
                 valid            within size limits.     stored, and            
                                                          displayed/downloaded   
                                                          as intended.           

  FUNC-015       File upload      Upload disallowed type, Upload is rejected     P1
                 invalid          oversized, or malformed safely with a useful   
                                  file.                   message.               

  FUNC-016       File download    Download an authorized  Correct file is        P2
                                  file.                   returned with safe     
                                                          filename and expected  
                                                          content.               

  FUNC-017       Empty state      Open a feature with no  Helpful empty state    P3
                                  records.                appears; no broken     
                                                          layout or error.       

  FUNC-018       Error state      Cause a controlled      User sees a safe,      P1
                                  API/server failure.     actionable error;      
                                                          technical details are  
                                                          not exposed.           

  FUNC-019       Data persistence Save data, refresh,     Persisted data remains P1
                                  sign out/in, and reopen correct and            
                                  it.                     consistent.            

  FUNC-020       Business-rule    Exercise key business   Only permitted         P1
                 validation       rules and prohibited    transitions/actions    
                                  state transitions.      are accepted.          
  ---------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Unit testing

Unit tests validate small, isolated units such as functions, hooks,
services, validators, and components.

  --------------------------------------------------------------------------------
  ID             Test case      Steps / scenario    Expected result Priority
  -------------- -------------- ------------------- --------------- --------------
  UNIT-001       Valid input to Call a core         Correct output  P1
                 core function  function with valid is returned.    
                                input.                              

  UNIT-002       Invalid input  Call with invalid,  Input is        P1
                 to core        missing, or null    rejected or     
                 function       input as            handled         
                                applicable.         according to    
                                                    the defined     
                                                    contract.       

  UNIT-003       Boundary       Test zero, minimum, Boundary        P1
                 values         maximum, and        behavior        
                                boundary-adjacent   matches         
                                values.             requirements.   

  UNIT-004       Calculation    Test tax, price,    Results are     P1
                 accuracy       discount, totals,   accurate,       
                                or other            including       
                                calculations.       rounding rules. 

  UNIT-005       Date/time      Test time zones,    Dates and times P1
                 logic          daylight-saving     are handled     
                                transitions where   consistently    
                                relevant,           with product    
                                month/year          rules.          
                                boundaries, and                     
                                invalid dates.                      

  UNIT-006       Permission     Test each role      Access decision P1
                 helper         against each        matches the     
                                protected action.   permission      
                                                    matrix.         

  UNIT-007       State          Test allowed and    Only valid      P1
                 transition     disallowed status   transitions are 
                 logic          transitions.        produced.       

  UNIT-008       Error handling Simulate dependency Errors are      P1
                                errors and rejected handled without 
                                promises.           unhandled       
                                                    exceptions or   
                                                    data            
                                                    corruption.     

  UNIT-009       Component      Render components   Correct content P2
                 rendering      for normal,         and controls    
                                loading, empty, and appear in each  
                                error states.       state.          

  UNIT-010       Test isolation Run tests           Tests are       P2
                                individually and as deterministic   
                                a suite.            and do not      
                                                    depend on       
                                                    execution       
                                                    order.          
  --------------------------------------------------------------------------------

**Guidance:** Unit tests should be fast, deterministic, and independent.
Mock external services where appropriate; separately test the real
integration boundaries.

------------------------------------------------------------------------

## 5. Integration and API testing

Verify communication between application modules, services, databases,
queues, and third-party providers.

  ----------------------------------------------------------------------------------------------
  ID             Test case                   Steps / scenario     Expected result Priority
  -------------- --------------------------- -------------------- --------------- --------------
  INT-001        Frontend-to-API integration Trigger a UI action  Correct request P1
                                             that calls an API.   is sent and     
                                                                  response is     
                                                                  rendered.       

  INT-002        API success response        Send a valid         Correct status  P1
                                             request.             code, response  
                                                                  schema, and     
                                                                  data are        
                                                                  returned.       

  INT-003        API validation response     Send missing or      Appropriate 4xx P1
                                             invalid fields.      response and    
                                                                  safe validation 
                                                                  details are     
                                                                  returned.       

  INT-004        API authentication          Call a protected     Request is      P1
                                             endpoint without     rejected.       
                                             credentials.                         

  INT-005        API authorization           Call an endpoint     Request is      P1
                                             using a user with    denied and data 
                                             insufficient         is not          
                                             permissions.         disclosed or    
                                                                  changed.        

  INT-006        Database                    Exercise             Records are     P1
                 create/read/update/delete   repository/service   saved and       
                                             operations against a retrieved       
                                             test database.       accurately.     

  INT-007        Database constraints        Submit duplicate or  Constraint is   P1
                                             invalid values       enforced        
                                             covered by           without         
                                             constraints.         inconsistent    
                                                                  data.           

  INT-008        Transaction rollback        Force a failure      Partial changes P1
                                             during a multi-step  are rolled back 
                                             transaction.         or reconciled   
                                                                  as designed.    

  INT-009        Third-party API success     Use provider sandbox Integration     P1
                                             or a controlled test handles the     
                                             endpoint.            valid response  
                                                                  correctly.      

  INT-010        Third-party API timeout     Simulate a slow or   Timeout/retry   P1
                                             unavailable          behavior is     
                                             provider.            bounded and     
                                                                  user receives a 
                                                                  safe outcome.   

  INT-011        Webhook signature           Send valid, invalid, Only            P1
                 verification                and missing          authenticated   
                                             signatures.          webhook events  
                                                                  are accepted.   

  INT-012        Duplicate webhook delivery  Deliver the same     Processing is   P1
                                             event more than      idempotent;     
                                             once.                duplicate side  
                                                                  effects are     
                                                                  prevented.      

  INT-013        Queue/message processing    Publish valid and    Messages are    P2
                                             invalid messages.    processed,      
                                                                  retried, or     
                                                                  dead-lettered   
                                                                  according to    
                                                                  policy.         

  INT-014        API pagination contract     Request multiple     Stable          P2
                                             pages and boundary   pagination with 
                                             page values.         correct         
                                                                  metadata and no 
                                                                  unintended      
                                                                  duplication.    

  INT-015        API rate limiting           Exceed configured    Requests are    P1
                                             request limits.      throttled with  
                                                                  documented      
                                                                  response        
                                                                  behavior.       

  INT-016        API compatibility           Compare response     Existing        P1
                                             contract with        supported       
                                             supported clients.   clients         
                                                                  continue to     
                                                                  work or         
                                                                  versioning is   
                                                                  handled.        
  ----------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 6. End-to-end (E2E) testing

Test complete user journeys through the application. Use realistic but
non-production test accounts and data.

  -------------------------------------------------------------------------------
  ID             Test case      Steps / scenario  Expected result  Priority
  -------------- -------------- ----------------- ---------------- --------------
  E2E-001        New user       Register, verify  User completes   P1
                 journey        account if        onboarding and   
                                required, sign    reaches the      
                                in, and open      correct          
                                dashboard.        dashboard.       

  E2E-002        Returning user Sign in, navigate Session and      P1
                 journey        key pages,        navigation work  
                                refresh, and sign as designed.     
                                out.                               

  E2E-003        Password       Request reset and User can         P1
                 recovery       complete the      securely regain  
                 journey        reset flow.       account access.  

  E2E-004        Primary        Complete the      All steps,       P1
                 business       product's main    statuses,        
                 workflow       journey from      notifications,   
                                initiation to     and records are  
                                completion.       correct.         

  E2E-005        Role-based     Perform a         Each role sees   P1
                 workflow       workflow as each  and can perform  
                                supported role.   only permitted   
                                                  actions.         

  E2E-006        Payment        Complete a        Payment and      P1
                 success        sandbox payment   order/booking    
                 journey        and receive       states are       
                                confirmation.     consistent and   
                                                  no duplicate     
                                                  charge occurs.   

  E2E-007        Payment        Simulate decline, State is         P1
                 failure        timeout,          accurate; user   
                 journey        cancellation, and can safely retry 
                                pending payment.  or recover.      

  E2E-008        Notification   Trigger an event  Correct          P2
                 journey        that should send  recipient and    
                                an email, SMS, or message are      
                                push              delivered        
                                notification.     according to     
                                                  preferences.     

  E2E-009        Admin          Admin creates,    Changes are      P1
                 management     edits, disables,  persisted and    
                 journey        or approves a     audit trail is   
                                test record.      correct.         

  E2E-010        Recovery after Interrupt a       No duplicate or  P1
                 interruption   workflow and      lost             
                                resume it.        transaction;     
                                                  user sees the    
                                                  correct state.   

  E2E-011        Multi-user     Use two separate  Users can access P1
                 isolation      accounts and      only their own   
                                attempt to access or explicitly    
                                each other's      shared data.     
                                records.                           

  E2E-012        Complete       Run the agreed    Critical         P1
                 critical       production-safe   production       
                 journey after  smoke journey.    functionality    
                 deployment                       works without    
                                                  unsafe test      
                                                  transactions.    
  -------------------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Regression testing

Run regression tests after changes to code, dependencies, configuration,
database schema, or infrastructure.

  --------------------------------------------------------------------------------
  ID             Test case        Steps / scenario Expected result  Priority
  -------------- ---------------- ---------------- ---------------- --------------
  REG-001        Authentication   Retest login,    Existing         P1
                 regression       logout, reset,   authentication   
                                  and session      behavior remains 
                                  expiry.          correct.         

  REG-002        Authorization    Retest role and  No               P1
                 regression       ownership        access-control   
                                  restrictions.    behavior has     
                                                   regressed.       

  REG-003        Core workflow    Retest the       Existing         P1
                 regression       primary business workflow remains 
                                  journey.         functional.      

  REG-004        Payment          Retest success,  Financial        P1
                 regression       failure,         records and      
                                  pending, refund, states remain    
                                  and webhook      accurate.        
                                  paths as                          
                                  applicable.                       

  REG-005        Data migration   Run migration on Data is          P1
                 regression       a representative preserved and    
                                  copy and verify  transformed      
                                  old/new data.    correctly.       

  REG-006        API contract     Run contract     Existing         P1
                 regression       tests for        consumers remain 
                                  supported        compatible.      
                                  endpoints and                     
                                  clients.                          

  REG-007        Notification     Retest event     Notifications    P2
                 regression       triggers,        remain correct   
                                  templates,       and are not      
                                  preferences, and duplicated.      
                                  recipients.                       

  REG-008        Search/report    Retest search,   Results and      P2
                 regression       filters,         totals remain    
                                  exports, and     accurate.        
                                  reports.                          

  REG-009        UI regression    Retest key       No major visual  P2
                                  layouts and      or interaction   
                                  interactions at  breakage.        
                                  supported                         
                                  viewport sizes.                   

  REG-010        Dependency       Retest affected  No incompatible  P1
                 upgrade          modules after    behavior or      
                 regression       dependency       runtime errors   
                                  changes.         are introduced.  
  --------------------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Security testing

Use a risk-based security assessment. Test only systems and accounts you
are authorized to assess. Avoid destructive tests in production.

  ---------------------------------------------------------------------------------------
  ID             Test case         Steps / scenario  Expected result       Priority
  -------------- ----------------- ----------------- --------------------- --------------
  SEC-001        Authentication    Request protected Access is denied.     P1
                 enforcement       resources without                       
                                   a valid                                 
                                   session/token.                          

  SEC-002        Broken            Change a record   Unauthorized data is  P0
                 object-level      identifier to     not returned or       
                 authorization     another test      modified.             
                                   user's record.                          

  SEC-003        Role-based access Attempt           Server enforces       P0
                 control           restricted        permissions           
                                   actions using     regardless of UI      
                                   lower-privilege   visibility.           
                                   roles.                                  

  SEC-004        Session expiry    Use an expired or Access is rejected    P1
                                   revoked           and reauthentication  
                                   session/token.    is required.          

  SEC-005        Password storage  Review            Passwords use an      P0
                                   implementation    appropriate salted    
                                   and               password-hashing      
                                   configuration.    algorithm; plaintext  
                                                     passwords are never   
                                                     stored.               

  SEC-006        Injection         Submit safe test  Inputs are safely     P0
                 resistance        payloads in       handled; no           
                                   query, body, and  unauthorized query    
                                   search inputs.    execution occurs.     

  SEC-007        Cross-site        Test reflected,   Untrusted content is  P0
                 scripting (XSS)   stored, and DOM   safely encoded or     
                                   input/output      sanitized.            
                                   paths in an                             
                                   authorized test                         
                                   environment.                            

  SEC-008        Cross-site        Test              Appropriate CSRF      P1
                 request forgery   state-changing    defenses are          
                 (CSRF)            browser requests  enforced.             
                                   where                                   
                                   cookie-based                            
                                   authentication is                       
                                   used.                                   

  SEC-009        CORS              Send requests     Only intended origins P2
                 configuration     from allowed and  and methods are       
                                   untrusted         permitted.            
                                   origins.                                

  SEC-010        Rate limiting and Test login,       Abuse is throttled;   P1
                 brute-force       reset, OTP, and   accounts are not      
                 resistance        sensitive         exposed to easy       
                                   endpoints within  enumeration.          
                                   an approved test                        
                                   limit.                                  

  SEC-011        Sensitive data    Inspect           Secrets and sensitive P0
                 exposure          responses, logs,  personal/payment data 
                                   errors, URLs, and are not unnecessarily 
                                   client storage.   exposed.              

  SEC-012        File upload       Test file type,   Unsafe files are      P1
                 security          size, content     rejected or isolated; 
                                   validation,       uploaded content      
                                   storage, and      cannot execute on the 
                                   access control.   server.               

  SEC-013        Transport         Verify HTTPS,     Sensitive traffic     P1
                 security          certificate       uses correctly        
                                   validity, and     configured TLS.       
                                   secure cookie                           
                                   settings.                               

  SEC-014        Security headers  Inspect           Headers are           P2
                                   applicable        configured according  
                                   browser security  to application needs. 
                                   headers.                                

  SEC-015        Dependency        Scan              Known vulnerabilities P1
                 vulnerabilities   dependencies,     are assessed and      
                                   containers, and   critical/high risks   
                                   build artifacts.  are remediated or     
                                                     formally accepted.    

  SEC-016        Secret management Search source,    No live secrets are   P0
                                   build artifacts,  exposed; secrets are  
                                   logs, and         stored and rotated    
                                   repository        securely.             
                                   history using                           
                                   approved                                
                                   scanners.                               

  SEC-017        Account           Compare responses Responses do not      P2
                 enumeration       for existing and  unnecessarily reveal  
                                   non-existing      account existence.    
                                   accounts.                               

  SEC-018        Audit logging     Perform sensitive Security-relevant     P1
                                   administrative    actions are logged    
                                   actions.          with appropriate      
                                                     actor and timestamp,  
                                                     without logging       
                                                     secrets.              

  SEC-019        Data deletion and Exercise          Data is handled       P1
                 privacy           account/data      according to          
                                   deletion and      documented legal and  
                                   retention         product requirements. 
                                   workflows.                              

  SEC-020        Backup access     Verify backup     Backups are           P1
                 control           storage and       encrypted/protected   
                                   restore           and accessible only   
                                   permissions.      to authorized         
                                                     identities.           
  ---------------------------------------------------------------------------------------

**Security references:** - OWASP ASVS:
https://owasp.org/www-project-application-security-verification-standard/ -
OWASP Web Security Testing Guide:
https://owasp.org/www-project-web-security-testing-guide/ - OWASP API
Security: https://owasp.org/www-project-api-security/ - OWASP MASVS:
https://mas.owasp.org/MASVS/ - OWASP MASTG: https://mas.owasp.org/MASTG/

------------------------------------------------------------------------

## 9. Performance, load, stress, and stability testing

Define measurable service-level objectives before testing. Example
targets below are placeholders, not universal standards. Agree targets
based on business needs, user geography, device capability, and
architecture.

  ------------------------------------------------------------------------------
  ID             Test case      Steps / scenario  Expected result Priority
  -------------- -------------- ----------------- --------------- --------------
  PERF-001       Baseline       Measure key pages Results meet    P1
                 response time  and APIs under    the agreed      
                                light load.       baseline/SLO.   

  PERF-002       Expected       Simulate expected Error rate and  P1
                 concurrent     normal peak       latency remain  
                 load           concurrency.      within agreed   
                                                  limits.         

  PERF-003       Peak load      Simulate the      Application     P1
                                forecast peak     remains usable  
                                traffic.          and recovers    
                                                  normally.       

  PERF-004       Stress test    Increase load     Failure is      P1
                                beyond expected   graceful;       
                                capacity in a     system recovers 
                                controlled        without data    
                                environment.      corruption.     

  PERF-005       Soak test      Run               No progressive  P2
                                representative    memory,         
                                load for an       connection, or  
                                extended period.  resource leak.  

  PERF-006       Database       Run               Query latency   P1
                 performance    representative    and resource    
                                queries and       use meet agreed 
                                inspect           targets.        
                                slow-query                        
                                behavior.                         

  PERF-007       Large data     Test search,      Operations      P2
                 volume         lists, exports,   remain within   
                                and reports with  agreed          
                                realistic data    performance     
                                volume.           limits.         

  PERF-008       File transfer  Upload/download   Transfer time   P2
                 performance    representative    and resource    
                                file sizes.       use meet        
                                                  requirements.   

  PERF-009       Cache behavior Test cold cache,  Data remains    P1
                                warm cache, and   correct and     
                                invalidation.     cache does not  
                                                  serve stale     
                                                  unauthorized    
                                                  data.           

  PERF-010       Resource usage Observe CPU,      Resources       P2
                                memory, disk,     remain within   
                                connections, and  agreed limits.  
                                mobile resource                   
                                use.                              

  PERF-011       Network        Test with         Timeouts and    P2
                 latency        increased latency retries are     
                                and packet loss   safe; UI        
                                in a controlled   communicates    
                                environment.      state.          

  PERF-012       Recovery after Remove load after Queues and      P1
                 overload       a stress          services        
                                scenario.         recover without 
                                                  manual data     
                                                  repair.         
  ------------------------------------------------------------------------------

**Performance test notes:**

-   Use production-like data volumes, with anonymized or synthetic data.
-   Never run uncontrolled stress tests against production.
-   Define throughput, p95/p99 latency, error-rate, and resource
    thresholds before execution.
-   Verify that retries do not amplify overload or duplicate business
    transactions.

------------------------------------------------------------------------

## 10. Compatibility and responsive web testing

Test only the browsers, versions, devices, and viewport ranges declared
as supported.

  -----------------------------------------------------------------------------
  ID             Test case       Steps /         Expected result Priority
                                 scenario                        
  -------------- --------------- --------------- --------------- --------------
  COMP-WEB-001   Chrome          Run critical    No functional   P1
                 compatibility   journeys on     or layout       
                                 supported       defects.        
                                 Chrome                          
                                 versions.                       

  COMP-WEB-002   Firefox         Run critical    No functional   P2
                 compatibility   journeys on     or layout       
                                 supported       defects.        
                                 Firefox                         
                                 versions.                       

  COMP-WEB-003   Safari          Run critical    No functional   P1
                 compatibility   journeys on     or layout       
                                 supported       defects.        
                                 Safari                          
                                 versions.                       

  COMP-WEB-004   Edge            Run critical    No functional   P2
                 compatibility   journeys on     or layout       
                                 supported Edge  defects.        
                                 versions.                       

  COMP-WEB-005   Desktop         Test supported  Content and     P1
                 viewport        desktop         controls remain 
                                 resolutions and usable.         
                                 zoom.                           

  COMP-WEB-006   Tablet viewport Test portrait   Layout adapts   P2
                                 and landscape   without clipped 
                                 layouts.        or inaccessible 
                                                 controls.       

  COMP-WEB-007   Mobile viewport Test narrow and Responsive      P1
                                 wide supported  layout and      
                                 mobile          interactions    
                                 viewports.      work correctly. 

  COMP-WEB-008   Browser         Refresh a       Correct route   P1
                 refresh/deep    nested route    loads without   
                 URL             and open it     server 404,     
                                 directly.       where route is  
                                                 supported.      

  COMP-WEB-009   Browser         Test back,      Navigation and  P2
                 navigation      forward, and    state behave as 
                                 new-tab         designed.       
                                 behavior.                       

  COMP-WEB-010   Browser storage Test cookies,   Application     P2
                                 local/session   handles storage 
                                 storage, and    restrictions    
                                 blocked storage safely.         
                                 scenarios.                      

  COMP-WEB-011   Browser         Test common     Fields remain   P3
                 autofill and    form autofill   usable and      
                 password        behavior.       secure.         
                 manager                                         

  COMP-WEB-012   Responsive      Test long text, Content does    P2
                 content         translations,   not overlap or  
                                 large numbers,  become          
                                 and empty       inaccessible.   
                                 values.                         
  -----------------------------------------------------------------------------

------------------------------------------------------------------------

## 11. Android-specific testing

Test on representative physical devices and/or a reliable device lab.
Cover the minimum supported Android version, current target version, and
important device families.

  ---------------------------------------------------------------------------------------------
  ID             Test case               Steps / scenario   Expected result      Priority
  -------------- ----------------------- ------------------ -------------------- --------------
  AND-001        Fresh installation      Install the signed App installs and     P1
                                         release candidate  launches             
                                         on a clean device. successfully.        

  AND-002        Upgrade installation    Upgrade from the   User data and        P1
                                         previous supported settings are         
                                         production         preserved or         
                                         version.           migrated as          
                                                            specified.           

  AND-003        Uninstall/reinstall     Uninstall and      Data                 P2
                                         reinstall using    retention/deletion   
                                         documented         matches product      
                                         behavior.          requirements.        

  AND-004        Supported Android       Run critical flows No OS-specific       P1
                 versions                across the         crashes or           
                                         supported OS       functional failures. 
                                         matrix.                                 

  AND-005        Device and screen       Test               Layout and           P1
                 compatibility           representative     interactions remain  
                                         phone/tablet sizes usable.              
                                         and densities.                          

  AND-006        Permission granted      Grant camera,      Feature works as     P1
                                         location,          expected.            
                                         notification, or                        
                                         other required                          
                                         permission.                             

  AND-007        Permission denied       Deny a permission  App explains the     P1
                                         and use the        limitation and does  
                                         related feature.   not crash.           

  AND-008        Permission revoked      Revoke permission  App handles the      P1
                                         in system settings changed permission   
                                         while app is       safely.              
                                         installed.                              

  AND-009        Push notification       Send a test FCM    Correct notification P1
                                         notification in    behavior and         
                                         supported app      navigation occur.    
                                         states.                                 

  AND-010        Notification permission Test notification  App respects user    P2
                                         permission prompt  choice and explains  
                                         and denial on      how to enable        
                                         applicable Android notifications if     
                                         versions.          needed.              

  AND-011        Background/foreground   Switch apps,       State is restored or P1
                                         background the     refreshed correctly. 
                                         app, and return.                        

  AND-012        Process death/restart   Let the OS         App recovers without P1
                                         terminate the      corrupting or        
                                         process and reopen duplicating work.    
                                         the app.                                

  AND-013        Back navigation         Use the Android    Navigation follows   P2
                                         system back        expected behavior    
                                         gesture/button     without accidental   
                                         across key         data loss.           
                                         screens.                                

  AND-014        Deep links              Open valid,        Correct screen opens P1
                                         invalid, and       or safe fallback is  
                                         unauthenticated    shown.               
                                         deep links.                             

  AND-015        Offline mode            Disable network    Offline state is     P1
                                         and use key        clear; unsafe        
                                         screens/actions.   operations are not   
                                                            falsely reported as  
                                                            successful.          

  AND-016        Network switching       Switch             Requests recover or  P1
                                         Wi-Fi/mobile data  fail safely without  
                                         during an          duplicate actions.   
                                         operation.                              

  AND-017        Incoming interruption   Test call, alarm,  App resumes in a     P2
                                         notification       consistent state.    
                                         shade, and app                          
                                         switching.                              

  AND-018        Keyboard and input      Test keyboard      Inputs remain        P2
                                         types, focus,      visible and usable.  
                                         validation, and                         
                                         dismissal.                              

  AND-019        Battery and resource    Observe battery,   Resource use is      P2
                 use                     memory, and CPU    within agreed        
                                         during             limits.              
                                         representative                          
                                         use.                                    

  AND-020        Release signing and     Verify release     Correct signed       P1
                 package                 artifact, package  release artifact is  
                                         ID, version,       produced.            
                                         signing, and build                      
                                         configuration.                          

  AND-021        Store testing track     Install and test   Distribution,        P1
                                         through the        update, and tester   
                                         intended Play      access work as       
                                         testing track.     intended.            

  AND-022        Android app links       Verify verified    Links open the       P2
                                         App Links and      correct app screen   
                                         fallback behavior  or safe web          
                                         where configured.  fallback.            
  ---------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 12. iOS-specific testing

Test on representative physical iPhones and iPads if supported. Include
the minimum supported iOS version and current supported versions.

  -----------------------------------------------------------------------------------------
  ID             Test case               Steps / scenario   Expected result  Priority
  -------------- ----------------------- ------------------ ---------------- --------------
  IOS-001        Fresh installation      Install the        App installs and P1
                                         release candidate  launches         
                                         on a clean         successfully.    
                                         supported device.                   

  IOS-002        Upgrade installation    Upgrade from the   Data and         P1
                                         previous supported settings are     
                                         version.           preserved or     
                                                            migrated as      
                                                            specified.       

  IOS-003        Supported iOS versions  Run critical flows No OS-specific   P1
                                         across the         crashes or       
                                         supported OS       functional       
                                         matrix.            failures.        

  IOS-004        Device compatibility    Test supported     Layout and       P1
                                         iPhone/iPad models interactions     
                                         and orientations.  remain usable.   

  IOS-005        Permission granted      Grant camera,      Related feature  P1
                                         location, photos,  works as         
                                         microphone, and    expected.        
                                         other applicable                    
                                         permissions.                        

  IOS-006        Permission              Deny and later     App handles      P1
                 denied/revoked          revoke permissions restrictions     
                                         in Settings.       gracefully.      

  IOS-007        Push notifications      Test APNs delivery Correct          P1
                                         and navigation in  notification     
                                         relevant app       behavior occurs. 
                                         states.                             

  IOS-008        Background/foreground   Background the app State is         P1
                                         and return.        restored or      
                                                            refreshed        
                                                            correctly.       

  IOS-009        App                     Terminate and      App recovers     P1
                 termination/relaunch    relaunch           without          
                                         during/after a     corrupting or    
                                         workflow.          duplicating      
                                                            work.            

  IOS-010        Universal links         Open valid,        Correct screen   P1
                                         invalid, and       or safe fallback 
                                         unauthenticated    opens.           
                                         Universal Links.                    

  IOS-011        Face ID/Touch ID        Test biometric     Authentication   P1
                                         success, failure,  follows the      
                                         cancellation, and  security design. 
                                         device passcode                     
                                         fallback if                         
                                         supported.                          

  IOS-012        Safe areas and notches  Test supported     Content is not   P2
                                         devices with       obscured by      
                                         different          system UI.       
                                         safe-area insets.                   

  IOS-013        Keyboard behavior       Test focus,        Inputs remain    P2
                                         keyboard types,    visible and      
                                         scrolling, and     usable.          
                                         dismissal.                          

  IOS-014        Dynamic Type            Increase system    Supported text   P2
                                         text size.         scales without   
                                                            clipping or loss 
                                                            of               
                                                            functionality.   

  IOS-015        Offline mode            Disable network    Offline state is P1
                                         and use key        clear; no false  
                                         screens/actions.   success is       
                                                            shown.           

  IOS-016        Network switching       Switch             Request recovers P1
                                         Wi-Fi/mobile data  or fails safely  
                                         during an          without          
                                         operation.         duplication.     

  IOS-017        Interruption handling   Test calls, Siri,  App resumes      P2
                                         notifications, and consistently.    
                                         app switching.                      

  IOS-018        Battery and resource    Observe battery,   Resource use is  P2
                 use                     memory, and CPU    within agreed    
                                         during             limits.          
                                         representative                      
                                         use.                                

  IOS-019        Signing and             Verify bundle ID,  Release archive  P1
                 entitlements            certificates,      is correctly     
                                         provisioning,      signed and       
                                         capabilities, and  configured.      
                                         entitlements.                       

  IOS-020        TestFlight distribution Install and test   Build            P1
                                         the build through  distribution,    
                                         TestFlight.        access, and      
                                                            update work as   
                                                            expected.        

  IOS-021        App Store metadata and  Verify metadata,   Submission       P1
                 privacy                 privacy            information is   
                                         disclosures,       accurate and     
                                         screenshots, age   complete.        
                                         rating, and review                  
                                         notes.                              

  IOS-022        iPad support            If supported, test iPad experience  P2
                                         multitasking,      meets the        
                                         orientation,       declared support 
                                         layout, and input. requirements.    
  -----------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Accessibility testing

Use WCAG 2.2 AA as a useful web target where applicable. Mobile apps
should also be tested with native assistive technologies.

  -------------------------------------------------------------------------------
  ID             Test case       Steps / scenario Expected result  Priority
  -------------- --------------- ---------------- ---------------- --------------
  A11Y-001       Keyboard-only   Navigate all key All interactive  P1
                 navigation      web flows        controls are     
                                 without a mouse. reachable and    
                                                  operable.        

  A11Y-002       Visible focus   Tab through      Focus indicator  P1
                                 interactive      is visible and   
                                 elements.        logical.         

  A11Y-003       Screen reader   Inspect controls Controls have    P1
                 labels          using a screen   meaningful       
                                 reader.          names, roles,    
                                                  and states.      

  A11Y-004       Heading         Inspect page     Headings provide P2
                 structure       heading          a logical        
                                 hierarchy.       document         
                                                  structure.       

  A11Y-005       Color contrast  Check text and   Contrast meets   P1
                                 meaningful UI    the applicable   
                                 elements.        WCAG criteria.   

  A11Y-006       Color-only      Inspect errors,  Meaning is not   P2
                 meaning         statuses, and    conveyed by      
                                 charts.          color alone.     

  A11Y-007       Text resizing   Increase text    Content remains  P1
                                 size and browser readable and     
                                 zoom.            usable without   
                                                  unintended loss. 

  A11Y-008       Form errors     Submit invalid   Errors are       P1
                                 forms with       identified and   
                                 assistive        associated with  
                                 technology.      relevant fields. 

  A11Y-009       Images and      Inspect          Appropriate      P2
                 icons           meaningful       alternative text 
                                 images and       or accessible    
                                 icon-only        names are        
                                 buttons.         provided.        

  A11Y-010       Motion and      Enable           Non-essential    P2
                 animation       reduced-motion   motion is        
                                 preferences.     reduced or       
                                                  removed          
                                                  appropriately.   

  A11Y-011       Touch target    Test mobile      Controls are     P2
                 size            interactive      comfortably      
                                 target           operable and     
                                 dimensions and   meet applicable  
                                 spacing.         guidance.        

  A11Y-012       Native screen   Test iOS         Navigation and   P1
                 reader          VoiceOver and    controls are     
                                 Android TalkBack understandable   
                                 on key journeys. and operable.    
  -------------------------------------------------------------------------------

------------------------------------------------------------------------

## 14. Smoke and sanity testing

Smoke testing is a short build/deployment health check. Sanity testing
is a focused check of a specific change or fix.

  --------------------------------------------------------------------------------------
  ID             Test case      Steps / scenario         Expected result  Priority
  -------------- -------------- ------------------------ ---------------- --------------
  SMK-001        Application    Launch the application   App starts and   P1
                 starts         or open the web URL.     primary entry    
                                                         point loads.     

  SMK-002        Backend health Check approved           Required         P1
                                health/readiness         services report  
                                endpoints.               healthy status.  

  SMK-003        Database       Run a safe               Application can  P1
                 connectivity   connectivity/readiness   reach the        
                                check.                   required         
                                                         database.        

  SMK-004        Login          Sign in with an approved Authentication   P1
                                test account.            succeeds.        

  SMK-005        Main dashboard Open the main dashboard. Essential data   P1
                                                         loads without    
                                                         blocking errors. 

  SMK-006        Critical API   Call the key read-only   Expected         P1
                                API.                     response is      
                                                         returned.        

  SMK-007        Primary        Open the start of the    Workflow is      P1
                 workflow entry primary business         accessible.      
                                workflow.                                 

  SMK-008        Static assets  Load required images,    Assets load      P2
                                scripts, fonts, and      without material 
                                styles.                  failures.        

  SMK-009        Recent fix     Re-run the exact         The fix works    P1
                 sanity         scenario affected by a   and no immediate 
                                bug fix.                 related issue    
                                                         appears.         

  SMK-010        Error          Confirm test error is    Monitoring       P2
                 monitoring     visible in the intended  captures the     
                                monitoring system.       expected signal  
                                                         without exposing 
                                                         secrets.         
  --------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 15. User Acceptance Testing (UAT)

UAT confirms that the product meets business needs. It should be
performed or approved by the designated product owner/business
stakeholders.

  -------------------------------------------------------------------------------------
  ID             Test case       Steps / scenario     Expected result    Priority
  -------------- --------------- -------------------- ------------------ --------------
  UAT-001        Requirements    Map approved         All                P1
                 coverage        requirements to      release-critical   
                                 executed acceptance  requirements have  
                                 scenarios.           evidence.          

  UAT-002        Primary         Business user        Workflow meets     P1
                 business        completes the main   business           
                 journey         workflow.            acceptance         
                                                      criteria.          

  UAT-003        Role-specific   Representative users Tasks and          P1
                 tasks           complete tasks for   permissions match  
                                 each role.           business           
                                                      expectations.      

  UAT-004        Business        Verify fees, tax,    Values match       P1
                 calculations    totals, commissions, approved business  
                                 or other domain      rules.             
                                 calculations.                           

  UAT-005        Reports and     Review key reports   Data, totals,      P2
                 exports         and exported files.  labels, and        
                                                      permissions are    
                                                      correct.           

  UAT-006        Notifications   Review               Content, timing,   P2
                 and             business-triggered   recipients, and    
                 communication   messages.            links are correct. 

  UAT-007        Exception       Business user        Exceptions are     P1
                 handling        exercises agreed     handled in an      
                                 exception scenarios. acceptable and     
                                                      understandable     
                                                      way.               

  UAT-008        Final           Product owner        Written approval   P1
                 acceptance      reviews open defects or documented      
                                 and test evidence.   rejection is       
                                                      recorded.          
  -------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 16. Deployment and production-readiness testing

Deployment readiness covers infrastructure, configuration, data,
observability, and recovery---not only application functionality.

  ------------------------------------------------------------------------------------------
  ID             Test case           Steps / scenario     Expected result     Priority
  -------------- ------------------- -------------------- ------------------- --------------
  DEP-001        Environment         Compare required     Correct             P1
                 configuration       staging/production   configuration is    
                                     configuration with   present; no staging 
                                     approved deployment  values leak into    
                                     settings.            production.         

  DEP-002        Secret              Verify secrets are   No secrets are      P0
                 configuration       injected through     committed or        
                                     approved secret      printed in logs.    
                                     management.                              

  DEP-003        Production build    Create the exact     Reproducible,       P1
                                     release artifact     versioned artifact  
                                     from the approved    is produced.        
                                     commit/tag.                              

  DEP-004        Database migration  Run migrations       Migration completes P1
                 rehearsal           against a            and data checks     
                                     production-like      pass.               
                                     copy.                                    

  DEP-005        Migration           Rehearse documented  Recovery procedure  P1
                 rollback/recovery   recovery for failed  is understood and   
                                     migration where      safe.               
                                     rollback is                              
                                     supported.                               

  DEP-006        Backup creation     Create a backup      Backup completes    P1
                                     before a risky       and is retained     
                                     release or           securely.           
                                     migration.                               

  DEP-007        Backup restore      Restore a backup     Data and            P1
                                     into an isolated     application can be  
                                     environment.         restored within     
                                                          agreed objectives.  

  DEP-008        TLS and domain      Verify DNS, HTTPS,   Production domain   P1
                                     certificate chain,   is secure and       
                                     and expiry           resolves correctly. 
                                     monitoring.                              

  DEP-009        CI/CD pipeline      Run the release      Pipeline blocks     P1
                                     pipeline with        deployment when     
                                     required checks.     mandatory checks    
                                                          fail.               

  DEP-010        Deployment          Verify only          Production          P1
                 permissions         authorized           deployment is       
                                     identities can       access-controlled   
                                     release to           and auditable.      
                                     production.                              

  DEP-011        Rollback rehearsal  Rehearse rollback to Rollback can be     P1
                                     the previous         completed within    
                                     known-good artifact. the agreed recovery 
                                                          objective.          

  DEP-012        Feature flags       Verify new features  Flag behavior and   P2
                                     can be safely        access are correct. 
                                     enabled/disabled if                      
                                     feature flags are                        
                                     used.                                    

  DEP-013        Monitoring and      Trigger controlled   Correct alerts      P1
                 alerts              test signals.        reach the           
                                                          responsible team.   

  DEP-014        Log quality         Inspect application  Logs are useful,    P1
                                     and infrastructure   correlated,         
                                     logs.                retained, and free  
                                                          of secrets.         

  DEP-015        Capacity and        Verify capacity      Scaling and limits  P2
                 autoscaling         limits and scaling   match the traffic   
                                     configuration where  plan.               
                                     applicable.                              

  DEP-016        Production smoke    Run approved         Production release  P1
                 test                read-only or safe    passes the smoke    
                                     critical checks      suite.              
                                     after deployment.                        

  DEP-017        External            Verify production    Integrations point  P1
                 integrations        credentials,         to the correct      
                                     callback URLs,       production          
                                     allowlists, and      resources.          
                                     provider                                 
                                     configuration.                           

  DEP-018        Incident ownership  Confirm              Release support     P1
                                     on-call/owner,       responsibilities    
                                     escalation route,    are clear.          
                                     and rollback                             
                                     decision-maker.                          
  ------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 17. Monitoring and post-release validation

Continue checks after go-live. Monitor the release closely during the
agreed observation window.

  --------------------------------------------------------------------------------
  ID             Test case        Steps /         Expected result   Priority
                                  scenario                          
  -------------- ---------------- --------------- ----------------- --------------
  MON-001        Application      Review error    No unexpected     P1
                 error rate       rate and        increase beyond   
                                  exception       agreed            
                                  trends after    thresholds.       
                                  deployment.                       

  MON-002        API latency      Review          Latency remains   P1
                                  p50/p95/p99     within agreed     
                                  latency for key SLOs.             
                                  endpoints.                        

  MON-003        Availability     Check uptime    Service meets     P1
                                  and health      agreed            
                                  indicators.     availability      
                                                  target.           

  MON-004        Crash monitoring Review          No                P1
                                  Android/iOS     release-related   
                                  crash-free      critical crash    
                                  sessions and    trend.            
                                  crash reports.                    

  MON-005        Payment          Compare         No unexplained    P0
                 reconciliation   provider events missing or        
                                  with internal   duplicate         
                                  payment/order   financial         
                                  records.        transactions.     

  MON-006        Queue and        Review queue    Jobs process      P1
                 background jobs  depth,          normally without  
                                  failures, and   unbounded         
                                  retry rates.    backlog.          

  MON-007        Database health  Review          Database remains  P1
                                  connections,    healthy.          
                                  query latency,                    
                                  storage, and                      
                                  errors.                           

  MON-008        Alert delivery   Confirm alerts  Actionable alerts P1
                                  reach the       are received and  
                                  assigned        acknowledged.     
                                  responders.                       

  MON-009        User feedback    Review support  Issues are        P2
                                  tickets and     triaged and       
                                  user reports    assigned.         
                                  after release.                    

  MON-010        Rollback         Compare         Release is        P1
                 decision         observed        retained or       
                                  release health  rolled back       
                                  with rollback   according to the  
                                  criteria.       approved plan.    
  --------------------------------------------------------------------------------

------------------------------------------------------------------------

## 18. Suggested CI/CD quality gates

A practical pipeline should automatically run appropriate checks before
allowing a release.

### Pull request / merge gate

-   Formatting, linting, and static type checks.
-   Unit tests.
-   Relevant integration tests.
-   Build verification.
-   Dependency and secret scanning.
-   Code review approval.
-   Required branch protection checks.

### Staging / release-candidate gate

-   Full relevant integration and E2E suite.
-   Regression suite.
-   API contract tests.
-   Security scanning and review.
-   Performance checks for critical paths.
-   Platform build verification.
-   QA review of failed, blocked, and deferred cases.

### Production gate

-   UAT approval.
-   No unresolved P0/P1 defects.
-   Any accepted P2/P3 risks documented with owner and due date.
-   Backup and migration plan verified.
-   Rollback plan verified.
-   Monitoring and incident ownership confirmed.
-   Release manager approval.

Do not use a single code-coverage percentage as proof of quality.
Coverage is a signal; meaningful assertions and risk coverage matter
more.

------------------------------------------------------------------------

## 19. Recommended test automation stack

Select tools based on the team's language, architecture, budget, and
maintenance capacity.

  -----------------------------------------------------------------------
  Area                                Example tools
  ----------------------------------- -----------------------------------
  JavaScript/TypeScript unit tests    Jest, Vitest

  React component tests               React Testing Library

  API tests                           Postman/Newman, Supertest

  Web E2E                             Playwright, Cypress

  React Native E2E                    Maestro, Detox

  Android native tests                JUnit, Espresso

  iOS native tests                    XCTest, XCUITest

  Security testing                    OWASP ZAP, Burp Suite, Snyk,
                                      Semgrep

  Load/performance                    k6, JMeter, Artillery

  Accessibility                       axe, Lighthouse, VoiceOver,
                                      TalkBack

  Android device coverage             Firebase Test Lab or an equivalent
                                      device lab

  iOS beta distribution               TestFlight

  CI/CD                               GitHub Actions or equivalent

  Error/crash monitoring              Sentry, Firebase Crashlytics, or
                                      equivalent
  -----------------------------------------------------------------------

Tools are examples, not a requirement to purchase or adopt every
product.

------------------------------------------------------------------------

## 20. Release sign-off template

Complete this section for each production release.

### Release details

  Field                   Value
  ----------------------- ----------------------
  Product/application     
  Release version/build   
  Platform                Web / Android / iOS
  Environment             Staging / Production
  Release commit/tag      
  Planned release date    
  QA owner                
  Engineering owner       
  Product/UAT approver    
  Release manager         

### Test summary

  Test category               Total   Pass   Fail   Blocked   N/A
  ------------------------- ------- ------ ------ --------- -----
  Functional                                                
  Unit                                                      
  Integration/API                                           
  E2E                                                       
  Regression                                                
  Security                                                  
  Performance                                               
  Compatibility                                             
  Android                                                   
  iOS                                                       
  Accessibility                                             
  Smoke/Sanity                                              
  UAT                                                       
  Deployment readiness                                      
  Post-release monitoring                                   

### Open defects and accepted risks

  ---------------------------------------------------------------------------------
  Defect ID  Description   Severity   Workaround   Owner      Target     Accepted
                                                              date       by
  ---------- ------------- ---------- ------------ ---------- ---------- ----------
                                                                         

  ---------------------------------------------------------------------------------

### Approval

  Role                Name   Decision           Date   Notes
  ------------------- ------ ------------------ ------ -------
  QA owner                   Approve / Reject          
  Engineering owner          Approve / Reject          
  Product/UAT owner          Approve / Reject          
  Release manager            Approve / Reject          

**Release decision:** GO / NO-GO

## **Rollback trigger(s):**

## **Rollback owner and procedure:**

## **Post-release observation window:**

------------------------------------------------------------------------

## 21. Minimum go-live criteria

A release should not proceed unless all applicable conditions below are
satisfied:

-   [ ] All release-critical requirements have been tested.
-   [ ] Critical user journeys pass.
-   [ ] No open P0 or P1 defects remain.
-   [ ] Security findings have been reviewed and critical/high risks
    resolved or explicitly accepted under policy.
-   [ ] Authentication, authorization, and user-data isolation are
    verified.
-   [ ] Payment and other financial workflows are reconciled, if
    applicable.
-   [ ] Supported browsers, devices, and OS versions have been covered.
-   [ ] Performance meets agreed SLOs.
-   [ ] Database migration and backup plan are verified.
-   [ ] Restore and rollback procedures are documented and rehearsed to
    the extent appropriate.
-   [ ] Monitoring, alerts, and incident ownership are ready.
-   [ ] UAT and release approvals are recorded.
-   [ ] Production smoke-test plan is ready.

A checked box must represent actual evidence, not an assumption.

------------------------------------------------------------------------

## 22. Tailoring this plan to a project

Before execution, the QA lead should define:

1.  **Scope:** Features, services, APIs, platforms, and integrations
    included in the release.
2.  **Supported matrix:** Browsers, OS versions, device models, screen
    sizes, and accessibility requirements.
3.  **Critical journeys:** The business workflows whose failure would
    block release.
4.  **Risk profile:** Personal data, payments, regulated data, admin
    functions, external integrations, and operational impact.
5.  **Test data:** Safe accounts, roles, sample records, and provider
    sandbox credentials.
6.  **Performance targets:** Expected concurrency, throughput, latency,
    error rate, and resource limits.
7.  **Release strategy:** Full rollout, staged rollout, canary, feature
    flags, and rollback conditions.
8.  **Ownership:** Named engineering, QA, product, security, and release
    approvers.

## 23. Useful standards and references

-   ISTQB: https://www.istqb.org/
-   OWASP Application Security Verification Standard (ASVS):
    https://owasp.org/www-project-application-security-verification-standard/
-   OWASP Web Security Testing Guide:
    https://owasp.org/www-project-web-security-testing-guide/
-   OWASP API Security Project:
    https://owasp.org/www-project-api-security/
-   OWASP Mobile Application Security Verification Standard (MASVS):
    https://mas.owasp.org/MASVS/
-   OWASP Mobile Application Security Testing Guide (MASTG):
    https://mas.owasp.org/MASTG/
-   Web Content Accessibility Guidelines (WCAG) 2.2:
    https://www.w3.org/TR/WCAG22/
-   Playwright: https://playwright.dev/
-   Android testing: https://developer.android.com/training/testing
-   Apple testing: https://developer.apple.com/documentation/xctest

------------------------------------------------------------------------

**End of document**
