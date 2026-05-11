/* eslint-disable prettier/prettier */
    import { ExecutionContext } from "@nestjs/common";
    import { AuthGuard } from "./auth.guard";

    export class OptionalAuthGuard extends AuthGuard {
        async canActivate(context: ExecutionContext): Promise<boolean> {
            try {
                await super.canActivate(context)

            } catch {
                // Ignore auth errors for optional auth
            }
            return true
        }
    }