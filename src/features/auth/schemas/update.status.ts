import z from "zod";

export const   UpdateRoleSchema = z.object({
    
    email: z.string(),
    role: z.enum(["citoyen", "agent_municipale", "admin"])

})


  
    
    