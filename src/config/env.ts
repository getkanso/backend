import { z } from "zod";

const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    MONGODB_URI: z.string().min(1),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).optional()
});

const result = schema.safeParse(process.env);

if (!result.success) {
    process.stderr.write("Invalid environment configuration\n");
    process.stderr.write(JSON.stringify(result.error.flatten(), null, 2) + "\n");
    process.exit(1);
}

export const env = result.data;
