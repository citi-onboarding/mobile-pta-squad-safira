export type Role = "VENDEDOR" | "GERENTE" | "FINANCEIRO" | "ADMINISTRADOR";

/** The signed-in person, as `GET /auth/me` answers. */
export type Session = {
  id: string;
  nome: string;
  papel: Role;
};

export type Credentials = {
  email: string;
  senha: string;
};
