import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fvtzpqfeetkgxosevpud.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2dHpwcWZlZXRrZ3hvc2V2cHVkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODMwNTczNywiZXhwIjoyMDgzODgxNzM3fQ.SGYnO4uH_UO-q6IeUdcWl_8vyKiboGitQZd8g9qF78k';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
    console.log("Testing insert into clients...");
    const { data, error } = await supabase
        .from('clients')
        .insert([{
            company_name: 'Test Setup Corp Bypass',
            hr_contact_person: 'John Test',
            phone: '1234567890',
            email: 'testb@example.com',
            location: 'Test City',
            industry: 'Software',
            pricing_model: 'per_hire',
            commission_percentage: 8.33,
            credit_period: 30,
            mou_status: 'drafted',
            assigned_bdm_id: null
        }])
        .select();

    console.log("Clients response error:", error);

    if (!error && data) {
        const clientId = data[0].id;
        console.log("Testing insert into jobs for client:", clientId);
        const { data: jobData, error: jobError } = await supabase
            .from('job_requirements')
            .insert([{
                client_id: clientId,
                title: 'Dev Bypass',
                description: 'Test',
                status: 'open',
                positions: 1,
                salary: '10 LPA',
                location: 'Remote',
                experience: '2 years',
                skills: ['React'],
                candidates_submitted: 0,
                interviews_scheduled: 0,
                offers: 0,
                joinings: 0
            }])
            .select();
        console.log("Jobs response error:", jobError);
    }

    console.log("Testing insert into leads...");
    const { data: leadData, error: leadError } = await supabase
        .from('leads')
        .insert([{
            company_name: 'Lead Test Corp Bypass',
            hr_contact_person: 'Jane Test',
            phone: '0987654321',
            email: 'leadb@example.com',
            location: 'London',
            industry: 'Fintech',
            service_type: 'SEO',
            service_category: 'digital',
            status: 'new'
        }])
        .select();

    console.log("Leads response error:", leadError);
}

testInsert();
