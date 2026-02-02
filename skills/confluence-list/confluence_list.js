#!/usr/bin/env node
/**
 * List pages in a Confluence space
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

async function listPages(spaceKey = null, limit = 25, start = 0, titleFilter = null) {
    const config = loadConfig();
    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content`;

    const params = new URLSearchParams({
        limit: limit.toString(),
        start: start.toString(),
        expand: 'space,version,ancestors'
    });

    if (spaceKey) {
        params.append('spaceKey', spaceKey);
    }

    if (titleFilter) {
        params.append('title', titleFilter);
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
            console.error(`Error: Failed to fetch pages (HTTP ${response.status})`);
            const text = await response.text();
            console.error(text);
            process.exit(1);
        }

        const data = await response.json();

        console.log(`Found ${data.size} pages (total: ${data.size || 'unknown'})`);
        console.log('-'.repeat(80));

        for (const page of data.results) {
            const spaceName = page.space?.name || 'Unknown';
            const pageId = page.id;
            const title = page.title;
            const version = page.version?.number || 'N/A';

            console.log(`ID: ${pageId}`);
            console.log(`Title: ${title}`);
            console.log(`Space: ${spaceName}`);
            console.log(`Version: ${version}`);

            // Show parent page if exists
            const ancestors = page.ancestors || [];
            if (ancestors.length > 0) {
                const parent = ancestors[ancestors.length - 1];
                console.log(`Parent: ${parent.title || 'N/A'}`);
            }

            console.log(`URL: https://${config.domain}.atlassian.net/wiki/spaces/${page.space?.key || ''}/pages/${pageId}`);
            console.log('-'.repeat(80));
        }

        if (data._links?.next) {
            console.log(`\nMore pages available. Use --start ${start + limit} to see next page.`);
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

function printUsage() {
    console.log('Usage: node confluence_list.js [options]');
    console.log('');
    console.log('Options:');
    console.log('  --space       Space key to filter by');
    console.log('  --title       Filter by page title');
    console.log('  --limit       Number of results (default: 25)');
    console.log('  --start       Start index for pagination (default: 0)');
    console.log('  --help        Show this help message');
    console.log('');
    console.log('Examples:');
    console.log('  node confluence_list.js --space PRODUCTDOCS');
    console.log('  node confluence_list.js --space PRODUCTDOCS --title "Requirements"');
    console.log('  node confluence_list.js --limit 50 --start 25');
}

async function main() {
    const args = process.argv.slice(2);

    if (args.includes('--help') || args.includes('-h')) {
        printUsage();
        process.exit(0);
    }

    let spaceKey = null;
    let limit = 25;
    let start = 0;
    let titleFilter = null;

    // Parse options
    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--space' && i + 1 < args.length) {
            spaceKey = args[i + 1];
            i++;
        } else if (args[i] === '--title' && i + 1 < args.length) {
            titleFilter = args[i + 1];
            i++;
        } else if (args[i] === '--limit' && i + 1 < args.length) {
            limit = parseInt(args[i + 1], 10);
            if (isNaN(limit)) {
                console.error(`Error: Invalid limit value '${args[i + 1]}'`);
                process.exit(1);
            }
            i++;
        } else if (args[i] === '--start' && i + 1 < args.length) {
            start = parseInt(args[i + 1], 10);
            if (isNaN(start)) {
                console.error(`Error: Invalid start value '${args[i + 1]}'`);
                process.exit(1);
            }
            i++;
        }
    }

    await listPages(spaceKey, limit, start, titleFilter);
}

main().catch(error => {
    console.error(`Fatal error: ${error.message}`);
    process.exit(1);
});
