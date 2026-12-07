export interface AxisConfig {
    scale: (val: any) => number;
    ticks: any[];
    isCategorical: boolean;
    innerW: number;
    innerH: number;
    axisColor: string;
    axisThickness: number;
    fontFamily: string;
    fontSize: number;
    gridColor?: string;
    gridThickness?: number;
    showGrid?: boolean;
    thousandsSeparator?: string;
    label?: string;
    labelFontSize?: number;
    marginBottom?: number;
    marginLeft?: number;
}

import { renderLabel } from './latex';

export function renderXAxis(config: AxisConfig): string {
    const rawFont = (config.fontFamily && !String(config.fontFamily).startsWith('theme:')) ? String(config.fontFamily) : 'sans-serif';
    const safeFont = rawFont.replace(/&quot;|["']/g, '').trim() || 'sans-serif';
    const axisColor = (config.axisColor && !config.axisColor.startsWith('theme:')) ? config.axisColor : '#666666';
    const axisThickness = (!isNaN(Number(config.axisThickness)) && Number(config.axisThickness) > 0) ? Number(config.axisThickness) : 1;
    const fontSize = (!isNaN(Number(config.fontSize)) && Number(config.fontSize) > 0) ? Number(config.fontSize) : 11;
    let svg = `<g class="x-axis" transform="translate(0,${config.innerH})" font-family="${safeFont}" font-size="${fontSize}" fill="${axisColor}">`;
    svg += `<line x1="0" y1="0" x2="${config.innerW}" y2="0" stroke="${axisColor}" stroke-width="${axisThickness}" />`;
    
    config.ticks.forEach(tick => {
        const xPos = config.scale(tick);
        
        // Grid line
        if (config.showGrid && config.gridColor) {
            svg += `<line x1="${xPos}" y1="0" x2="${xPos}" y2="${-config.innerH}" stroke="${config.gridColor}" stroke-width="${config.gridThickness || 1}" opacity="0.5" />`;
        }
        
        // Tick mark
        svg += `<line x1="${xPos}" y1="0" x2="${xPos}" y2="6" stroke="${config.axisColor}" stroke-width="${config.axisThickness}" />`;
        
        // Label
        let labelStr = config.isCategorical ? tick : parseFloat(Number(tick).toPrecision(4)).toString();
        if (!config.isCategorical && config.thousandsSeparator) {
            const parts = labelStr.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator);
            labelStr = parts.join('.');
        }
        svg += renderLabel(labelStr, xPos, 10, {
            color: config.axisColor,
            fontFamily: safeFont,
            fontSize: fontSize,
            align: 'middle',
            baseline: 'hanging'
        });
    });
    
    if (config.label) {
        const labelFontSize = (!isNaN(Number(config.labelFontSize)) && Number(config.labelFontSize) > 0) ? Number(config.labelFontSize) : fontSize;
        const xLines = String(config.label).split('\n').length;
        const labelHeight = labelFontSize * (1.2 * (xLines - 1) + 1.25);
        let labelY = 10 + fontSize * 1.5 + 5;
        if (config.marginBottom !== undefined && config.marginBottom > 0) {
            const maxLabelY = config.marginBottom - labelHeight - 4;
            if (labelY > maxLabelY) {
                labelY = Math.max(10 + fontSize * 1.1 + 2, maxLabelY);
            }
        }
        svg += renderLabel(config.label, config.innerW / 2, labelY, {
            color: config.axisColor,
            fontFamily: safeFont,
            fontSize: labelFontSize,
            align: 'middle',
            baseline: 'hanging'
        });
    }
    
    svg += `</g>`;
    return svg;
}

export function renderYAxis(config: AxisConfig): string {
    const rawFont = (config.fontFamily && !String(config.fontFamily).startsWith('theme:')) ? String(config.fontFamily) : 'sans-serif';
    const safeFont = rawFont.replace(/&quot;|["']/g, '').trim() || 'sans-serif';
    const axisColor = (config.axisColor && !config.axisColor.startsWith('theme:')) ? config.axisColor : '#666666';
    const axisThickness = (!isNaN(Number(config.axisThickness)) && Number(config.axisThickness) > 0) ? Number(config.axisThickness) : 1;
    const fontSize = (!isNaN(Number(config.fontSize)) && Number(config.fontSize) > 0) ? Number(config.fontSize) : 11;
    let svg = `<g class="y-axis" font-family="${safeFont}" font-size="${fontSize}" fill="${axisColor}">`;
    svg += `<line x1="0" y1="0" x2="0" y2="${config.innerH}" stroke="${axisColor}" stroke-width="${axisThickness}" />`;
    
    let maxTickChars = 0;
    
    config.ticks.forEach(tick => {
        const yPos = config.scale(tick);
        
        // Grid line
        if (config.showGrid && config.gridColor) {
            svg += `<line x1="0" y1="${yPos}" x2="${config.innerW}" y2="${yPos}" stroke="${config.gridColor}" stroke-width="${config.gridThickness || 1}" opacity="0.5" />`;
        }
        
        // Tick mark
        svg += `<line x1="-6" y1="${yPos}" x2="0" y2="${yPos}" stroke="${config.axisColor}" stroke-width="${config.axisThickness}" />`;
        
        // Label
        let labelStr = config.isCategorical ? String(tick) : parseFloat(Number(tick).toPrecision(4)).toString();
        if (!config.isCategorical && config.thousandsSeparator) {
            const parts = labelStr.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator);
            labelStr = parts.join('.');
        }
        
        if (labelStr.length > maxTickChars) {
            maxTickChars = labelStr.length;
        }
        
        svg += renderLabel(labelStr, -10, yPos, {
            color: config.axisColor,
            fontFamily: safeFont,
            fontSize: fontSize,
            align: 'end',
            baseline: 'middle'
        });
    });
    
    if (config.label) {
        const labelFontSize = (!isNaN(Number(config.labelFontSize)) && Number(config.labelFontSize) > 0) ? Number(config.labelFontSize) : fontSize;
        const tickWidthEst = config.ticks.length > 0 ? Math.max(fontSize * 1.5, maxTickChars * fontSize * 0.6) : 0;
        let xOffset = -10 - tickWidthEst - 15;
        if (config.marginLeft !== undefined && config.marginLeft > 0) {
            const yLines = String(config.label).split('\n').length;
            const labelHalfExtent = labelFontSize * (0.6 + (yLines - 1) * 0.6);
            const minXOffset = -(config.marginLeft - labelHalfExtent - 4);
            if (xOffset < minXOffset) {
                xOffset = Math.min(-10 - tickWidthEst - 6, minXOffset);
            }
        }
        svg += renderLabel(config.label, xOffset, config.innerH / 2, {
            color: config.axisColor,
            fontFamily: safeFont,
            fontSize: labelFontSize,
            align: 'middle',
            baseline: 'middle',
            rotation: -90
        });
    }
    
    svg += `</g>`;
    return svg;
}
