#!/usr/bin/env node

/**
 * Customization Guide - Template Header/Footer Tweaker
 * 
 * Quick script untuk customize header/footer tanpa edit HTML langsung
 * Usage: node customize-template.js --brand "RAMADAN" --footer "Make Dua"
 */

const fs = require('fs');
const path = require('path');

const TEMPLATE_PATH = path.join(__dirname, 'templates', 'template-v2.html');
const BACKUP_DIR = path.join(__dirname, '.backups');

// Ensure backup dir exists
if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

class TemplateCustomizer {
    constructor() {
        this.templateContent = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
    }

    // Create backup sebelum modify
    backup() {
        const timestamp = new Date().toISOString().split('T')[0];
        const backupPath = path.join(BACKUP_DIR, `template-v2-${timestamp}.html`);
        fs.writeFileSync(backupPath, this.templateContent);
        console.log(`✓ Backup created: ${backupPath}`);
    }

    // Update header brand text
    setHeaderBrand(brand) {
        this.templateContent = this.templateContent.replace(
            /<div class="header-brand">[^<]*<\/div>/,
            `<div class="header-brand">${brand}</div>`
        );
        console.log(`✓ Header brand updated to: "${brand}"`);
        return this;
    }

    // Update header subtitle
    setHeaderSubtitle(subtitle) {
        this.templateContent = this.templateContent.replace(
            /<div class="header-subtitle">[^<]*<\/div>/,
            `<div class="header-subtitle">${subtitle}</div>`
        );
        console.log(`✓ Header subtitle updated to: "${subtitle}"`);
        return this;
    }

    // Update footer text (line 1)
    setFooterLine1(text) {
        const regex = /(<div class="footer">[\s\S]*?<div class="footer-text">)[^<]*(<\/div>)/;
        this.templateContent = this.templateContent.replace(regex, `$1${text}$2`);
        console.log(`✓ Footer line 1 updated to: "${text}"`);
        return this;
    }

    // Update footer text (main)
    setFooterMain(text) {
        const regex = /(<div class="footer-subtext">)[^<]*(<\/div>)/;
        this.templateContent = this.templateContent.replace(regex, `$1${text}$2`);
        console.log(`✓ Footer main updated to: "${text}"`);
        return this;
    }

    // Update footer text (line 3)
    setFooterLine3(text) {
        const matches = this.templateContent.match(/<div class="footer-text">[^<]*<\/div>/g);
        if (matches && matches.length >= 2) {
            this.templateContent = this.templateContent.replace(
                new RegExp(`(${matches[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(\\s+)(<div class="footer-text">)[^<]*(</div>)`),
                (match, p1, p2, p3, p4) => `${p1}${p2}${p3}${text}${p4}`
            );
        }
        console.log(`✓ Footer line 3 updated to: "${text}"`);
        return this;
    }

    // Change theme colors
    setThemeColor(themeName, bgColor, textColor) {
        const themeUpperCase = themeName.toUpperCase();
        const themeClass = themeName.toLowerCase();
        
        // Update background color
        this.templateContent = this.templateContent.replace(
            new RegExp(`(\.bg-layer\\.${themeClass}\\s*\\{[^}]*background:\\s*).*?(;[^}]*)`, 'g'),
            `$1linear-gradient(135deg, ${bgColor} 0%, var(--${themeClass}-light) 100%)$2`
        );
        
        console.log(`✓ Theme colors updated for ${themeName} mode`);
        return this;
    }

    // Add custom CSS rule
    addCustomCSS(selector, rules) {
        const cssBlock = `\n        /* Custom CSS */\n        ${selector} {\n${Object.entries(rules).map(([k, v]) => `            ${k}: ${v};`).join('\n')}\n        }`;
        this.templateContent = this.templateContent.replace('</style>', cssBlock + '\n    </style>');
        console.log(`✓ Custom CSS added for: ${selector}`);
        return this;
    }

    // Save changes
    save(outputPath) {
        if (!outputPath) {
            outputPath = TEMPLATE_PATH;
        }
        fs.writeFileSync(outputPath, this.templateContent);
        console.log(`✓ Template saved to: ${outputPath}`);
        return this;
    }

    // Get current state
    getState() {
        return {
            headerBrand: this.extractText('header-brand'),
            headerSubtitle: this.extractText('header-subtitle'),
            footerLine1: this.extractText('footer-text', 0),
            footerMain: this.extractText('footer-subtext'),
            footerLine3: this.extractText('footer-text', 1),
        };
    }

    extractText(className, index = 0) {
        const regex = new RegExp(`<div class="${className}">[^<]*<\\/div>`, 'g');
        const matches = this.templateContent.match(regex);
        if (matches && matches[index]) {
            return matches[index].replace(/<[^>]*>/g, '');
        }
        return '';
    }
}

// ============================================================
// PRESET CAMPAIGNS
// ============================================================

const CAMPAIGNS = {
    khatam: {
        headerBrand: 'KHATAM',
        headerSubtitle: 'AL-QUR\'AN',
        footerLine1: 'Ramadan ends. But Your',
        footerMain: 'KHATAM',
        footerLine3: 'doesn\'t have to.'
    },
    
    ramadan_focus: {
        headerBrand: 'RAMADAN',
        headerSubtitle: 'KAREEM',
        footerLine1: 'Maximize your',
        footerMain: 'IBADAH',
        footerLine3: 'this blessed month'
    },
    
    quran_daily: {
        headerBrand: 'DAILY',
        headerSubtitle: 'QUR\'AN',
        footerLine1: 'Read Allah\'s',
        footerMain: 'WORD',
        footerLine3: 'every single day'
    },
    
    ayah_hadith: {
        headerBrand: 'AYAH',
        headerSubtitle: 'OF THE DAY',
        footerLine1: 'Wisdom from',
        footerMain: 'ALLAH',
        footerLine3: 'and His Messenger'
    },

    motivational: {
        headerBrand: 'ISLAMIC',
        headerSubtitle: 'MOTIVATION',
        footerLine1: 'Stay focused,',
        footerMain: 'STAY STRONG',
        footerLine3: 'in your faith'
    }
};

// ============================================================
// CLI USAGE
// ============================================================

function printUsage() {
    console.log(`
Khatmine Template Customizer

Usage:
  node customize-template.js --campaign [name]        # Use preset campaign
  node customize-template.js --brand "TEXT"            # Custom header brand
  node customize-template.js --subtitle "TEXT"         # Custom subtitle
  node customize-template.js --footer "TEXT"           # Custom footer main
  
Preset Campaigns:
  khatam              - Default Khatam campaign
  ramadan_focus       - Ramadan-focused
  quran_daily         - Daily Quran reminder
  ayah_hadith         - Ayah/Hadith of the day
  motivational        - General Islamic motivation

Examples:
  node customize-template.js --campaign ramadan_focus
  node customize-template.js --brand "QURANIC" --subtitle "WISDOM"
  node customize-template.js --campaign khatam --footer "Your Journey"

Options:
  --campaign NAME     Load preset campaign
  --brand TEXT        Set header brand text
  --subtitle TEXT     Set header subtitle
  --footer TEXT       Set footer main text
  --footer-1 TEXT     Set footer line 1
  --footer-3 TEXT     Set footer line 3
  --backup            Create backup before changes
  --save PATH         Save to custom path instead of overwriting
  --show              Show current state
`);
}

// ============================================================
// MAIN
// ============================================================

function main() {
    const args = process.argv.slice(2);

    if (args.length === 0 || args.includes('--help')) {
        printUsage();
        return;
    }

    const customizer = new TemplateCustomizer();
    let campaign = null;
    let backup = false;
    let savePath = null;
    let showState = false;

    // Parse arguments
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        const next = args[i + 1];

        if (arg === '--campaign' && next) {
            campaign = next;
            i++;
        } else if (arg === '--brand' && next) {
            customizer.setHeaderBrand(next);
            i++;
        } else if (arg === '--subtitle' && next) {
            customizer.setHeaderSubtitle(next);
            i++;
        } else if (arg === '--footer' && next) {
            customizer.setFooterMain(next);
            i++;
        } else if (arg === '--footer-1' && next) {
            customizer.setFooterLine1(next);
            i++;
        } else if (arg === '--footer-3' && next) {
            customizer.setFooterLine3(next);
            i++;
        } else if (arg === '--backup') {
            backup = true;
        } else if (arg === '--save' && next) {
            savePath = next;
            i++;
        } else if (arg === '--show') {
            showState = true;
        }
    }

    // Apply preset campaign if specified
    if (campaign) {
        if (!CAMPAIGNS[campaign]) {
            console.error(`❌ Unknown campaign: ${campaign}`);
            console.log(`Available: ${Object.keys(CAMPAIGNS).join(', ')}`);
            process.exit(1);
        }

        const preset = CAMPAIGNS[campaign];
        customizer
            .setHeaderBrand(preset.headerBrand)
            .setHeaderSubtitle(preset.headerSubtitle)
            .setFooterLine1(preset.footerLine1)
            .setFooterMain(preset.footerMain)
            .setFooterLine3(preset.footerLine3);
    }

    // Show current state
    if (showState) {
        console.log('\n📋 Current Template State:');
        console.log(JSON.stringify(customizer.getState(), null, 2));
    }

    // Save changes
    console.log('\n✅ Template customization complete!');
    
    if (backup) {
        customizer.backup();
    }
    
    customizer.save(savePath);
}

// Run if called from CLI
if (require.main === module) {
    main();
}

module.exports = TemplateCustomizer;
