# Complete Data Flow Example: From Services Form to Supabase

## End-to-End Example: User Submits "SEO Service" Inquiry

### Step 1: User Interaction (Frontend)
```
Location: https://jobsnexgen.in/services

User sees:
┌────────────────────────────────┐
│   SEO (Search Engine...)        │
│   ───────────────────           │
│   [Get Started Button]          │
└────────────────────────────────┘

User clicks "Get Started"
→ Modal opens with SEO pre-selected
```

### Step 2: Modal Form Opens
```javascript
// JavaScript in services page automatically fills:
openServiceModal(button) {
    const serviceName = button.getAttribute('data-service');
    // serviceName = "SEO"
    
    document.getElementById('modalService').value = "SEO";
    
    // Auto-detect category:
    const digitalServices = ['SEO', 'Digital Marketing', ...];
    const category = digitalServices.includes(serviceName) ? 'digital' : 'physical';
    
    // category = "digital"
    document.getElementById('modalServiceCategory').value = "digital";
    
    $('#serviceLeadModal').modal('show');
}
```

### Step 3: User Fills Form
```
┌─────────────────────────────────┐
│  Get Service Information        │
├─────────────────────────────────┤
│                                 │
│  Full Name *                    │
│  [John Doe              ]       │
│                                 │
│  Email Address *                │
│  [john@example.com      ]       │
│                                 │
│  Phone Number *                 │
│  [+91 98765 43210       ]       │
│                                 │
│  Message (Optional)             │
│  [I need comprehensive SEO...]  │
│                                 │
│  [SUBMIT INQUIRY]               │
└─────────────────────────────────┘

Hidden Fields (Pre-filled):
- service = "SEO"
- service_category = "digital"
- _token = "[CSRF token from meta tag]"
```

### Step 4: Form Submission (JavaScript)
```javascript
document.getElementById('serviceLeadForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        name: "John Doe",
        email: "john@example.com",
        phone: "+91 98765 43210",
        service: "SEO",
        service_category: "digital",
        message: "I need comprehensive SEO...",
        _token: "[CSRF token]"
    };
    
    fetch('/api/service-lead', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': formData._token
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Thank you! We will contact you shortly...');
            $('#serviceLeadModal').modal('hide');
        }
    });
});
```

**Data Sent to Server**:
```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 98765 43210",
    "service": "SEO",
    "service_category": "digital",
    "message": "I need comprehensive SEO...",
    "_token": "[CSRF token]"
}
```

### Step 5: Backend Processing (Laravel)
**Endpoint**: `POST /api/service-lead`
**Controller**: `ServiceLeadController@submit`

```php
public function submit(Request $request)
{
    // Validate incoming data
    $validator = Validator::make($request->all(), [
        'name' => 'required|string|max:255',
        'email' => 'required|email|max:255',
        'phone' => 'required|string|max:20',
        'service' => 'required|string|max:255',
        'service_category' => 'nullable|in:digital,physical',
        'message' => 'nullable|string|max:1000'
    ]);

    // Prepare lead data
    $leadData = [
        'name' => $request->name,              // ← From form
        'email' => $request->email,            // ← From form
        'phone' => $request->phone,            // ← From form
        'service' => $request->service,        // ← From form (SEO)
        'service_category' => $request->service_category ?? 'digital',  // ← From form
        'message' => $request->message,        // ← From form
        'source' => 'services_page'            // ← System-set
    ];

    // Log the submission
    Log::info('Service lead submitted', [
        'service' => $leadData['service'],
        'category' => $leadData['service_category'],
        'email' => $leadData['email'],
        'source' => $leadData['source']
    ]);

    // Send to Supabase
    $success = $supabaseService->createLead($leadData);
    
    return response()->json([
        'success' => $success,
        'message' => $success ? 'Lead created successfully' : 'Failed to create lead'
    ]);
}
```

### Step 6: Supabase Service (Service Layer)
**File**: `app/Services/SupabaseService.php`

```php
public function createLead(array $leadData): bool
{
    try {
        // Extract and prepare data
        $serviceType = $leadData['service'] ?? 'Website Services Page';
        $serviceCategory = $leadData['service_category'] ?? 'digital';
        $source = "{$serviceType} ({$serviceCategory})";
        
        // Build Supabase payload
        $payload = [
            'company_name' => $leadData['company_name'] ?? 'Individual',
            'hr_contact_person' => $leadData['name'],              // ← From form
            'email' => $leadData['email'],                         // ← From form
            'phone' => $leadData['phone'],                         // ← From form
            'source' => $source,                                   // ← SEO (digital)
            
            // NEW FIELDS FOR 11 SERVICES:
            'service_type' => $serviceType,                        // ← SEO
            'service_category' => $serviceCategory,                // ← digital
            'created_from' => $leadData['source'] ?? 'services_page',  // ← services_page
            
            'notes' => $leadData['message'] ?? null,
            'status' => 'new',
            'industry' => 'Services Inquiry',
            'location' => 'Not Specified'
        ];

        // Send to Supabase
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . env('SUPABASE_SERVICE_ROLE_KEY'),
            'Content-Type' => 'application/json',
            'Prefer' => 'return=minimal'
        ])->post(
            env('SUPABASE_URL') . '/rest/v1/leads',
            $payload
        );

        Log::info('Lead created in Supabase', [
            'service_type' => $serviceType,
            'service_category' => $serviceCategory,
            'status_code' => $response->status()
        ]);

        return $response->successful();
    } catch (\Exception $e) {
        Log::error('Failed to create lead', ['error' => $e->getMessage()]);
        return false;
    }
}
```

### Step 7: Data Stored in Supabase
**Table**: `leads`

```sql
-- One row created with:
INSERT INTO leads (
    company_name,
    hr_contact_person,
    email,
    phone,
    source,
    service_type,           -- NEW
    service_category,       -- NEW
    created_from,           -- NEW
    notes,
    status,
    created_at,
    updated_at
) VALUES (
    'Individual',
    'John Doe',
    'john@example.com',
    '+91 98765 43210',
    'SEO (digital)',
    'SEO',                  -- ← New field
    'digital',              -- ← New field
    'services_page',        -- ← New field
    'I need comprehensive SEO...',
    'new',
    NOW(),
    NOW()
);
```

### Step 8: Data Analysis Queries

**Query 1: All SEO leads**
```sql
SELECT id, company_name, email, phone, created_from, created_at
FROM leads
WHERE service_type = 'SEO'
ORDER BY created_at DESC;
```

**Query 2: All digital service inquiries**
```sql
SELECT id, company_name, service_type, created_from, created_at
FROM leads
WHERE service_category = 'digital'
ORDER BY created_at DESC;
```

**Query 3: All inquiries from services page**
```sql
SELECT id, company_name, service_type, service_category, created_at
FROM leads
WHERE created_from = 'services_page'
ORDER BY created_at DESC;
```

**Query 4: Service summary**
```sql
SELECT 
    service_category,
    service_type,
    COUNT(*) as inquiries,
    COUNT(DISTINCT email) as unique_contacts
FROM leads
WHERE service_type IS NOT NULL
GROUP BY service_category, service_type
ORDER BY service_category, inquiries DESC;
```

### Step 9: Output/Results
```
Dashboard can now show:
✓ 5 digital service inquiries (SEO, Digital Marketing, etc.)
✓ 6 physical service inquiries (Lift, Facility, Healthcare, etc.)
✓ Lead source tracking (services_page vs contact_page, etc.)
✓ Service performance metrics
✓ Category-wise breakdown
```

---

## Complete Data Mapping Reference

| Frontend Form | Variable | Laravel Processing | Supabase Column | Example Value |
|---------------|----------|-------------------|-----------------|---------------|
| (Button click) | `data-service` | `$request->service` | `service_type` | "SEO" |
| (Auto-detect) | `data-category` | `$request->service_category` | `service_category` | "digital" |
| (System) | N/A | `'services_page'` | `created_from` | "services_page" |
| Name field | `$request->name` | `$leadData['name']` | `hr_contact_person` | "John Doe" |
| Email field | `$request->email` | `$leadData['email']` | `email` | "john@example.com" |
| Phone field | `$request->phone` | `$leadData['phone']` | `phone` | "+91 98765 43210" |
| Message field | `$request->message` | `$leadData['message']` | `notes` | "I need SEO..." |

---

## Three Different Service Submission Examples

### Example 1: Digital Service (Website Design)
```
Form Submission:
- service = "Website Designing"
- service_category = "digital" (auto)
- created_from = "services_page" (system)

Supabase record:
- service_type: "Website Designing"
- service_category: "digital"
- created_from: "services_page"
```

### Example 2: Physical Service (Lift Installation)
```
Form Submission:
- service = "Lift Installation"
- service_category = "physical" (auto)
- created_from = "services_page" (system)

Supabase record:
- service_type: "Lift Installation"
- service_category: "physical"
- created_from: "services_page"
```

### Example 3: GST Service (Professional Services)
```
Form Submission:
- service = "GST Services"
- service_category = "physical" (auto)
- created_from = "services_page" (system)

Supabase record:
- service_type: "GST Services"
- service_category: "physical"
- created_from: "services_page"
```

---

## Status Check After Implementation

Run this to verify the complete flow is working:

```sql
-- Check if leads are being saved with new fields
SELECT 
    id,
    company_name,
    hr_contact_person,
    service_type,
    service_category,
    created_from,
    created_at
FROM leads
WHERE created_from = 'services_page'
ORDER BY created_at DESC
LIMIT 5;
```

**Expected Output** after users submit forms:
```
id | company_name | hr_contact_person | service_type      | service_category | created_from  | created_at
---|--------------|-------------------|-------------------|------------------|---------------|-------------------
1  | Individual   | John Doe          | SEO               | digital          | services_page | 2026-02-27 10:00:00
2  | Individual   | Jane Smith        | Lift Installation | physical         | services_page | 2026-02-27 10:15:00
3  | Individual   | Bob Johnson       | Digital Marketing | digital          | services_page | 2026-02-27 10:30:00
```

✅ When you see this output, the integration is complete and working!
