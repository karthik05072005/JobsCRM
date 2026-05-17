import fs from 'fs';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or Key. Set them in the environment.');
    process.exit(1);
}

async function extractSchema() {
    console.log(`Fetching schema from ${supabaseUrl}...`);
    try {
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
            method: 'GET',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} ${await response.text()}`);
        }

        const openapi = await response.json();

        const definitions = openapi.definitions || openapi.components?.schemas || {};

        let schemaMd = '# Supabase Live Schema\n\n';
        schemaMd += `Generated on: ${new Date().toISOString()}\n\n`;

        for (const [tableName, tableDef] of Object.entries(definitions)) {
            schemaMd += `## Table: \`${tableName}\`\n\n`;
            if (tableDef.description) schemaMd += `*${tableDef.description}*\n\n`;
            schemaMd += `| Column | Type | Format | Description |\n`;
            schemaMd += `|--------|------|--------|-------------|\n`;

            const properties = tableDef.properties || {};
            for (const [colName, colDef] of Object.entries(properties)) {
                const type = colDef.type || 'any';
                const format = colDef.format || '-';
                const desc = colDef.description ? colDef.description.replace(/\n/g, ' ') : '-';
                schemaMd += `| ${colName} | ${type} | ${format} | ${desc} |\n`;
            }
            schemaMd += '\n';
        }

        // Save outputs
        fs.writeFileSync('supabase-live-schema.json', JSON.stringify(openapi, null, 2));
        fs.writeFileSync('supabase-live-schema.md', schemaMd);

        console.log('Schema extracted successfully!');
        console.log('- Raw OpenAPI Spec: supabase-live-schema.json');
        console.log('- Readable Markdown: supabase-live-schema.md');

    } catch (error) {
        console.error('Failed to extract schema:', error);
    }
}

extractSchema();
