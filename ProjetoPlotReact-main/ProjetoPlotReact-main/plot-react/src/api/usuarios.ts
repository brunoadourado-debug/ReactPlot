import type { usuario } from "../types/usuario";
import { api } from "./api";

// Lista os Usuarios cadastrados
export async function listarUsuario() : Promise<usuario[]> {
    const resposta = await api.get<usuario[]>("Usuario");
    return resposta.data;
}

export async function atualizarUsuario(id: number, dados: FormData) {
    const resposta = await api.put(`/Usuario/${id}`, dados); // ajuste a rota conforme seu backend
    return resposta.data;
}

// Busca usuario por ID
export async function BuscarUsuarioPorId(ID: number): Promise<usuario> {
    const resposta = await api.get<usuario>(`/Usuario/${ID}`);
    return resposta.data;
}
//Cadastra um novo usuario
export async function cadastrarUsuario(dados:FormData): Promise<usuario> {
    const resposta = await api.post<usuario>("Usuario", dados);
    return resposta.data;
}

//Atualiza os dados de um usuario
export async function editarUsuario(id:number, dados:FormData) : Promise<void> {
    await api.put(`Usuario/${id}`, dados)
}


//Exclui Usuario
// Exemplo caso você pegue o token do localStorage:
export async function excluirUsuario(id: number) {
    const token = localStorage.getItem("token"); // confira a chave exata onde você salva o token

    const resposta = await api.delete(`/Usuario/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return resposta.data;
}