/**
 * Structured Logger Utility
 * Provides consistent logging across all services with JSON output for production.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    service: string;
    message: string;
    metadata?: Record<string, any>;
}

const LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
};

const currentLogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

function shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[currentLogLevel];
}

function formatLog(entry: LogEntry): string {
    if (process.env.NODE_ENV === 'production') {
        // JSON format for log aggregation (CloudWatch, DataDog, etc.)
        return JSON.stringify(entry);
    }

    // Human-readable format for development
    const levelColors: Record<LogLevel, string> = {
        debug: '\x1b[90m',  // Gray
        info: '\x1b[36m',   // Cyan
        warn: '\x1b[33m',   // Yellow
        error: '\x1b[31m',  // Red
    };
    const reset = '\x1b[0m';
    const color = levelColors[entry.level];

    let output = `${color}[${entry.level.toUpperCase()}]${reset} [${entry.service}] ${entry.message}`;
    if (entry.metadata && Object.keys(entry.metadata).length > 0) {
        output += ` ${JSON.stringify(entry.metadata)}`;
    }
    return output;
}

function log(level: LogLevel, service: string, message: string, metadata?: Record<string, any>) {
    if (!shouldLog(level)) return;

    const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        service,
        message,
        metadata
    };

    const output = formatLog(entry);

    if (level === 'error') {
        console.error(output);
    } else if (level === 'warn') {
        console.warn(output);
    } else {
        console.log(output);
    }
}

export interface Logger {
    debug: (msg: string, meta?: Record<string, any>) => void;
    info: (msg: string, meta?: Record<string, any>) => void;
    warn: (msg: string, meta?: Record<string, any>) => void;
    error: (msg: string, meta?: Record<string, any>) => void;
}

export function createLogger(service: string): Logger {
    return {
        debug: (msg: string, meta?: Record<string, any>) => log('debug', service, msg, meta),
        info: (msg: string, meta?: Record<string, any>) => log('info', service, msg, meta),
        warn: (msg: string, meta?: Record<string, any>) => log('warn', service, msg, meta),
        error: (msg: string, meta?: Record<string, any>) => log('error', service, msg, meta),
    };
}
