#!/usr/bin/env node
/**
 * Write/update a Confluence page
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
        expand: 'version,space'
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
            return null;
        }

        if (data.size > 1) {
            console.error(`Warning: Multiple pages found with title '${title}':`);
            for (const page of data.results) {
                console.error(`  - ID: ${page.id}, Space: ${page.space.name}`);
            }
            console.error(`Using first result (ID: ${data.results[0].id})`);
        }

        return data.results[0];
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

async function getPageById(pageId) {
    const config = loadConfig();
    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content/${pageId}`;

    const params = new URLSearchParams({
        expand: 'version,space'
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

        return await response.json();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

async function updatePage(pageId, title, content, minorEdit = false) {
    const config = loadConfig();

    // Get current page data to get version number
    const pageData = await getPageById(pageId);
    const currentVersion = pageData.version.number;

    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content/${pageId}`;
    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    const payload = {
        version: {
            number: currentVersion + 1,
            minorEdit: minorEdit
        },
        title: title,
        type: 'page',
        body: {
            storage: {
                value: content,
                representation: 'storage'
            }
        }
    };

    try {
        const response = await fetch(baseUrl, {
            method: 'PUT',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Basic ${auth}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Error: Failed to update page (HTTP ${response.status})`);
            const text = await response.text();
            console.error(text);
            process.exit(1);
        }

        const data = await response.json();
        console.log(`Successfully updated page '${data.title}' (ID: ${data.id})`);
        console.log(`New version: ${data.version.number}`);
        console.log(`URL: https://${config.domain}.atlassian.net/wiki/spaces/${data.space.key}/pages/${data.id}`);

        return data;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

async function createPage(spaceKey, title, content, parentId = null) {
    const config = loadConfig();
    const baseUrl = `https://${config.domain}.atlassian.net/wiki/rest/api/content`;
    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    const payload = {
        type: 'page',
        title: title,
        space: {
            key: spaceKey
        },
        body: {
            storage: {
                value: content,
                representation: 'storage'
            }
        }
    };

    if (parentId) {
        payload.ancestors = [{ id: parentId }];
    }

    try {
        const response = await fetch(baseUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Basic ${auth}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Error: Failed to create page (HTTP ${response.status})`);
            const text = await response.text();
            console.error(text);
            process.exit(1);
        }

        const data = await response.json();
        console.log(`Successfully created page '${data.title}' (ID: ${data.id})`);
        console.log(`URL: https://${config.domain}.atlassian.net/wiki/spaces/${data.space.key}/pages/${data.id}`);

        return data;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

function printUsage() {
    console.log('Usage: node confluence_write.js --title <title> [options]');
    console.log('');
    console.log('Required:');
    console.log('  --title       Page title');
    console.log('');
    console.log('Content (one required):');
    console.log('  --file        File containing page content (HTML storage format)');
    console.log('  --content     Page content as string (HTML storage format)');
    console.log('');
    console.log('Options:');
    console.log('  --page-id     Page ID to update (if updating existing page)');
    console.log('  --space       Space key (required for creating new pages)');
    console.log('  --parent-id   Parent page ID (for creating child pages)');
    console.log('  --minor-edit  Mark as minor edit (for updates)');
    console.log('  --create      Force creation of new page');
    console.log('  --help        Show this help message');
    console.log('');
    console.log('Examples:');
    console.log('  node confluence_write.js --title "My Page" --space DOCS --file content.html');
    console.log('  node confluence_write.js --title "My Page" --content "<p>Hello World</p>"');
    console.log('  node confluence_write.js --page-id 12345 --title "Updated" --content "<p>New</p>"');
}

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        printUsage();
        process.exit(args.length === 0 ? 1 : 0);
    }

    let pageId = null;
    let title = null;
    let spaceKey = null;
    let filePath = null;
    let content = null;
    let parentId = null;
    let minorEdit = false;
    let forceCreate = false;

    // Parse options
    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--page-id' && i + 1 < args.length) {
            pageId = args[i + 1];
            i++;
        } else if (args[i] === '--title' && i + 1 < args.length) {
            title = args[i + 1];
            i++;
        } else if (args[i] === '--space' && i + 1 < args.length) {
            spaceKey = args[i + 1];
            i++;
        } else if (args[i] === '--file' && i + 1 < args.length) {
            filePath = args[i + 1];
            i++;
        } else if (args[i] === '--content' && i + 1 < args.length) {
            content = args[i + 1];
            i++;
        } else if (args[i] === '--parent-id' && i + 1 < args.length) {
            parentId = args[i + 1];
            i++;
        } else if (args[i] === '--minor-edit') {
            minorEdit = true;
        } else if (args[i] === '--create') {
            forceCreate = true;
        }
    }

    // Validate required arguments
    if (!title) {
        console.error('Error: --title is required');
        process.exit(1);
    }

    // Read content from file or argument
    if (filePath) {
        try {
            content = readFileSync(filePath, 'utf8');
        } catch (error) {
            console.error(`Error: Content file not found: ${filePath}`);
            process.exit(1);
        }
    } else if (!content) {
        console.error('Error: Either --file or --content must be provided');
        process.exit(1);
    }

    // Determine if we're creating or updating
    if (pageId) {
        // Update existing page by ID
        await updatePage(pageId, title, content, minorEdit);
    } else if (forceCreate) {
        // Force create new page
        if (!spaceKey) {
            console.error('Error: --space is required when creating a new page');
            process.exit(1);
        }
        await createPage(spaceKey, title, content, parentId);
    } else {
        // Try to find existing page by title, create if not found
        const existingPage = await findPageByTitle(title, spaceKey);

        if (existingPage) {
            console.error(`Found existing page with title '${title}' (ID: ${existingPage.id})`);
            console.error('Updating existing page...');
            await updatePage(existingPage.id, title, content, minorEdit);
        } else {
            console.error(`No existing page found with title '${title}'`);
            if (!spaceKey) {
                console.error('Error: --space is required when creating a new page');
                process.exit(1);
            }
            console.error('Creating new page...');
            await createPage(spaceKey, title, content, parentId);
        }
    }
}

main().catch(error => {
    console.error(`Fatal error: ${error.message}`);
    process.exit(1);
});
