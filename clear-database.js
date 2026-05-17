import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fvtzpqfeetkgxosevpud.supabase.co';
// Using the service role key to bypass RLS and delete all records
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2dHpwcWZlZXRrZ3hvc2V2cHVkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODMwNTczNywiZXhwIjoyMDgzODgxNzM3fQ.SGYnO4uH_UO-q6IeUdcWl_8vyKiboGitQZd8g9qF78k';

const supabase = createClient(supabaseUrl, supabaseKey);

const dummyUUID = '00000000-0000-0000-0000-000000000000';

async function clearDatabase() {
    console.log("Starting database cleanup...");

    // Order matters for foreign key constraints: delete children before parents
    const tablesToClear = [
        // Child tables first (tables with foreign keys)
        'alerts',
        'audit_logs',
        'follow_ups',
        'invoices',
        'job_requirements',
        'jobs',
        'candidates',
        'recruiters',
        // Parent tables last
        'leads',
        'clients',
        'commission_rules',
        'system_config',
        'users'
    ];

    for (const table of tablesToClear) {
        console.log(`Clearing table: ${table}...`);
        // Delete all records by matching where id is not a dummy UUID
        const { error } = await supabase
            .from(table)
            .delete()
            .neq('id', dummyUUID);

        if (error) {
            console.error(`Error clearing ${table}:`, error.message);
        } else {
            console.log(`Successfully cleared ${table}.`);
        }
    }
    console.log("Database cleanup finished.");
}

clearDatabase();
