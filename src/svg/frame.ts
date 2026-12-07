export interface ChartFrameConfig {
    width: number;
    height: number;
    backgroundColor: string;
    margin?: { top: number; right: number; bottom: number; left: number };
}

export const defaultMargin = { top: 60, right: 30, bottom: 60, left: 70 };

function parsePositiveNumber(value: any, fallback: number): number {
    const num = Number(value);
    return !isNaN(num) && num > 0 ? num : fallback;
}

export function computeAdaptiveMargins(properties?: Record<string, any>): { top: number, right: number, bottom: number, left: number } {
    if (!properties) return defaultMargin;

    const configuredTop = properties['plotMarginTop'] !== undefined ? Number(properties['plotMarginTop']) : defaultMargin.top;
    const configuredRight = properties['plotMarginRight'] !== undefined ? Number(properties['plotMarginRight']) : defaultMargin.right;
    const configuredBottom = properties['plotMarginBottom'] !== undefined ? Number(properties['plotMarginBottom']) : defaultMargin.bottom;
    const configuredLeft = properties['plotMarginLeft'] !== undefined ? Number(properties['plotMarginLeft']) : defaultMargin.left;

    const baseTop = isNaN(configuredTop) ? defaultMargin.top : configuredTop;
    const baseRight = isNaN(configuredRight) ? defaultMargin.right : configuredRight;
    const baseBottom = isNaN(configuredBottom) ? defaultMargin.bottom : configuredBottom;
    const baseLeft = isNaN(configuredLeft) ? defaultMargin.left : configuredLeft;

    const fontSize = parsePositiveNumber(properties['plotFontSize'], 11);
    const labelFontSize = parsePositiveNumber(properties['labelFontSize'], fontSize);
    const titleFontSize = parsePositiveNumber(properties['plotTitleFontSize'], 14);

    const showXTicks = properties['showXMajorTicks'] !== false;
    const showYTicks = properties['showYMajorTicks'] !== false;
    const xLabel = typeof properties['xLabel'] === 'string' ? properties['xLabel'].trim() : '';
    const yLabel = typeof properties['yLabel'] === 'string' ? properties['yLabel'].trim() : '';
    const title = typeof properties['title'] === 'string' ? properties['title'].trim() : '';

    let minTop = 0;
    if (title) {
        const titleLines = title.split('\n').length;
        minTop = Math.ceil(titleFontSize * (1.2 * (titleLines - 1) + 1.2) + 16);
    }

    let minBottom = 0;
    if (xLabel) {
        const xLines = xLabel.split('\n').length;
        const labelStart = showXTicks ? (10 + fontSize * 1.5 + 5) : 10;
        minBottom = Math.ceil(labelStart + labelFontSize * (1.2 * (xLines - 1) + 1.25) + 6);
    } else if (showXTicks) {
        minBottom = Math.ceil(10 + fontSize * 1.25 + 6);
    }

    let minLeft = 0;
    if (yLabel) {
        const yLines = yLabel.split('\n').length;
        const tickBlock = showYTicks ? (10 + fontSize * 1.8 + 15) : 10;
        minLeft = Math.ceil(tickBlock + labelFontSize * (0.65 + (yLines - 1) * 0.6) + 6);
    } else if (showYTicks) {
        minLeft = Math.ceil(10 + fontSize * 1.8 + 6);
    }

    return {
        top: Math.max(baseTop, minTop),
        right: baseRight,
        bottom: Math.max(baseBottom, minBottom),
        left: Math.max(baseLeft, minLeft)
    };
}

export function createChartFrame(config: ChartFrameConfig, properties?: Record<string, any>): { svg: string, innerW: number, innerH: number, margin: typeof defaultMargin, totalW: number, totalH: number } {
    const margin = config.margin || computeAdaptiveMargins(properties);
    
    // Base dimensions completely rigidly locked to exactly what the node requested
    const totalW = config.width;
    const totalH = config.height;

    const innerW = totalW - margin.left - margin.right;
    const innerH = totalH - margin.top - margin.bottom;
    
    // Render the SVG with exact physical width/height and overflow visible so long text acts like standard html elements
    let svg = `<svg width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" style="overflow: visible; max-width: 100%; max-height: 100%; object-fit: contain;" xmlns="http://www.w3.org/2000/svg">`;
    if (config.backgroundColor && config.backgroundColor !== 'transparent' && config.backgroundColor !== 'rgba(0,0,0,0)' && config.backgroundColor !== '#00000000' && !config.backgroundColor.startsWith('theme:')) {
        svg += `<rect width="${totalW}" height="${totalH}" fill="${config.backgroundColor}" />`;
    }
    svg += `<g class="main-group" transform="translate(${margin.left},${margin.top})">`;
    
    return { svg, innerW, innerH, margin, totalW, totalH };
}

import { renderLabel } from './latex';

export function closeChartFrame(svg: string, title: string, frame: { totalW: number, innerW: number, margin: { left: number } }, axisColor: string, fontFamily: string, titleFontSize: number): string {
    svg += `<!--OVERLAYS--></g>`;
    
    if (title) {
        const rawFont = (fontFamily && !String(fontFamily).startsWith('theme:')) ? String(fontFamily) : 'sans-serif';
        const safeFont = rawFont.replace(/&quot;|["']/g, '').trim() || 'sans-serif';
        const safeAxisColor = (axisColor && !axisColor.startsWith('theme:')) ? axisColor : '#333333';
        const safeFontSize = (!isNaN(Number(titleFontSize)) && Number(titleFontSize) > 0) ? Number(titleFontSize) : 14;
        const titleX = frame.margin.left + frame.innerW / 2;
        const titleY = frame.margin.top / 2;
        svg += renderLabel(title, titleX, titleY, {
            color: safeAxisColor,
            fontFamily: safeFont,
            fontSize: safeFontSize,
            align: 'middle',
            baseline: 'middle'
        });
    }
    
    svg += `</svg>`;
    return svg;
}
