#!/usr/bin/env node
/**
 * Read a Confluence page by ID or title
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function loadConfig() {
    const configPath = join(__dirname, '..', '..', 'confluence-config.json');

    try {
        const configData = readFileSync(configPath, 'utf8');
        const config = JSON.parse(configData);

        const requiredFields = ['domain', 'email', 'apiToken'];
        for (const field of requiredFields) {
            if (!config[field]) {
                console.error(`Error: Missing required field '${field}' in confluence-config.json`);
                process.exit(1);
            }
        }

        return config;
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.error(`Error: Configuration file not found at ${configPath}`);
            console.error('Please copy confluence-config.example.json to confluence-config.json and configure it.');
        } else {
            console.error(`Error loading config: ${error.message}`);
        }
        process.exit(1);
    }
}

async function findPageByTitle(title, spaceKey = null) {
    const config = loadConfig();
    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content`;

    const params = new URLSearchParams({
        title: title,
        expand: 'space'
    });

    if (spaceKey) {
        params.append('spaceKey', spaceKey);
    }

    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    try {
        const response = await fetch(`${baseUrl}?${params}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Basic ${auth}`
            }
        });

        if (!response.ok) {
            console.error(`Error: Failed to search for page (HTTP ${response.status})`);
            const text = await response.text();
            console.error(text);
            process.exit(1);
        }

        const data = await response.json();

        if (data.size === 0) {
            console.error(`Error: No page found with title '${title}'`);
            process.exit(1);
        }

        if (data.size > 1) {
            console.error(`Warning: Multiple pages found with title '${title}':`);
            for (const page of data.results) {
                console.error(`  - ID: ${page.id}, Space: ${page.space.name}`);
            }
            console.error(`Using first result (ID: ${data.results[0].id})`);
        }

        return data.results[0].id;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

async function readPage(pageId, outputFormat = 'text') {
    const config = loadConfig();
    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content/${pageId}`;

    const params = new URLSearchParams({
        expand: 'body.storage,version,space,ancestors'
    });

    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    try {
        const response = await fetch(`${baseUrl}?${params}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Basic ${auth}`
            }
        });

        if (!response.ok) {
            console.error(`Error: Failed to fetch page (HTTP ${response.status})`);
            const text = await response.text();
            console.error(text);
            process.exit(1);
        }

        const data = await response.json();

        if (outputFormat === 'json') {
            console.log(JSON.stringify(data, null, 2));
        } else if (outputFormat === 'body') {
            // Only output the body content
            const body = data.body?.storage?.value || '';
            console.log(body);
        } else {
            // Default text format with metadata
            console.log(`Title: ${data.title}`);
            console.log(`ID: ${data.id}`);
            console.log(`Space: ${data.space?.name || 'Unknown'}`);
            console.log(`Version: ${data.version?.number || 'N/A'}`);

            const ancestors = data.ancestors || [];
            if (ancestors.length > 0) {
                const parent = ancestors[ancestors.length - 1];
                console.log(`Parent: ${parent.title || 'N/A'}`);
            }

            console.log(`URL: https://${config.domain}.atlassian.net/wiki/spaces/${data.space?.key || ''}/pages/${data.id}`);
            console.log('\n' + '='.repeat(80));
            console.log('CONTENT (HTML Storage Format):');
            console.log('='.repeat(80) + '\n');

            const body = data.body?.storage?.value || '';
            console.log(body);
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

function printUsage() {
    console.log('Usage: node confluence_read.js <identifier> [options]');
    console.log('');
    console.log('Arguments:');
    console.log('  identifier    Page ID (numeric) or page title (string)');
    console.log('');
    console.log('Options:');
    console.log('  --space       Space key (required when using title)');
    console.log('  --format      Output format: text (default), json, or body');
    console.log('  --help        Show this help message');
    console.log('');
    console.log('Examples:');
    console.log('  node confluence_read.js 727875585');
    console.log('  node confluence_read.js "Product Requirements" --space PRODUCTDOCS');
    console.log('  node confluence_read.js 727875585 --format json');
}

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        printUsage();
        process.exit(args.length === 0 ? 1 : 0);
    }

    const identifier = args[0];
    let spaceKey = null;
    let outputFormat = 'text';

    // Parse options
    for (let i = 1; i < args.length; i++) {
        if (args[i] === '--space' && i + 1 < args.length) {
            spaceKey = args[i + 1];
            i++;
        } else if (args[i] === '--format' && i + 1 < args.length) {
            outputFormat = args[i + 1];
            if (!['text', 'json', 'body'].includes(outputFormat)) {
                console.error(`Error: Invalid format '${outputFormat}'. Must be: text, json, or body`);
                process.exit(1);
            }
            i++;
        }
    }

    // Try to use as page ID first, otherwise search by title
    let pageId;
    if (/^\d+$/.test(identifier)) {
        pageId = identifier;
    } else {
        pageId = await findPageByTitle(identifier, spaceKey);
    }

    await readPage(pageId, outputFormat);
}

main().catch(error => {
    console.error(`Fatal error: ${error.message}`);
    process.exit(1);
});
