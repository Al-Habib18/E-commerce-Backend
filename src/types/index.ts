import { Role } from "../generated/prisma/enums";

type TokenPayload = {
    userId:   string;
    role:     Role;
    email:    string;
    isEmailVerified: boolean;
};

export { TokenPayload };
