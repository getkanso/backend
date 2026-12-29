type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

const priorities: Record<LogLevel, number> = {
    debug: 10,
    info: 20,
    warn: 30,
    error: 40
};

const configuredLevel = process.env.LOG_LEVEL;
const minimumLevel: LogLevel = configuredLevel && configuredLevel in priorities
    ? configuredLevel as LogLevel
    : process.env.NODE_ENV === "production" ? "info" : "debug";

function write(level: LogLevel, message: string, context: LogContext = {}) {
    if (priorities[level] < priorities[minimumLevel]) {
        return;
    }

    const entry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        ...context
    };

    const output = JSON.stringify(entry);

    if (level === "error" || level === "warn") {
        process.stderr.write(output + "\n");
        return;
    }

    process.stdout.write(output + "\n");
}

export const logger = {
    debug: (message: string, context?: LogContext) => write("debug", message, context),
    info: (message: string, context?: LogContext) => write("info", message, context),
    warn: (message: string, context?: LogContext) => write("warn", message, context),
    error: (message: string, context?: LogContext) => write("error", message, context)
};
