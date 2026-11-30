import { useEffect, useState, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import "./Usuarios.css";
import type { usuario } from "../../types/usuario";
import { atualizarUsuario, cadastrarUsuario, listarUsuario, excluirUsuario } from "../../api/usuarios";

function Usuarios() {

    const [usuarios, setUsuarios] = useState<usuario[]>([]);

    // Controla o carregamento de usuários
    const [carregando, setCarregando] = useState(true);

    // Armazena o texto digitado na pesquisa
    const [busca, setBusca] = useState("");

    // Armazena o tipo de usuário selecionado
    const [filtroTipo, setFiltroTipo] = useState("");

    // Armazena o status selecionado
    const [filtroStatus, setFiltroStatus] = useState("");

    // Armazena os dados preenchidos no formulario
    const [nome, setNome] = useState("");
    const [email, setemail] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState("Usuario");
    const [senha, setSenha] = useState("");
    const [ativo, setAtivo] = useState(true);
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    const [idEdicao, setIdEdicao] = useState<number | null>(null);

    // Controla o envio do formulario
    const [salvando, setSalvando] = useState(false);

    function selecionarUsuario(usuario: usuario) {
        setIdEdicao(usuario.idUsuario);
        setNome(usuario.nome);
        setemail(usuario.email);
        setTipoUsuario(usuario.tipoUsuario);
        setAtivo(usuario.ativo);
        setSenha("");
        setArquivoImagem(null);

        const campoFoto = document.getElementById("foto") as HTMLInputElement;
        if (campoFoto) {
            campoFoto.value = "";
        }
    }

    function limparFormulario() {
        setIdEdicao(null);
        setNome("");
        setemail("");
        setTipoUsuario("Usuario");
        setSenha("");
        setAtivo(true);
        setArquivoImagem(null);

        const campoFoto = document.getElementById("foto") as HTMLInputElement;
        if (campoFoto) {
            campoFoto.value = "";
        }
    }

    async function salvarUsuario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (salvando) return;

        const dados = new FormData();

        dados.append("Nome", nome);
        dados.append("Email", email);
        dados.append("TipoUsuario", tipoUsuario);
        dados.append("Ativo", String(ativo));

        if (senha) {
            dados.append("Senha", senha);
        }

        if (arquivoImagem) {
            dados.append("ArquivoImagem", arquivoImagem);
        }

        try {
            setSalvando(true);

            if (idEdicao === null) {
                await cadastrarUsuario(dados);
                alert("Usuário cadastrado com sucesso!");
            } else {
                await atualizarUsuario(idEdicao, dados);
                alert("Usuário atualizado com sucesso!");
            }

            limparFormulario();
            await carregarUsuarios();
        } catch (error) {
            console.error("Erro ao salvar usuario:", error);
            alert("Não foi possível salvar o usuário.");
        } finally {
            setSalvando(false);
        }
    }

    async function removerUsuario(idUsuario: number) {
        if (!idUsuario) return;

        const confirmacao = window.confirm("Tem certeza que deseja excluir este usuário?");
        if (!confirmacao) return;

        try {
            await excluirUsuario(idUsuario);
            alert("Usuário excluído com sucesso!");

            if (idEdicao === idUsuario) {
                limparFormulario();
            }

            await carregarUsuarios();
        } catch (error) {
            console.error("Erro ao excluir usuário:", error);
            alert("Não foi possível excluir o usuário.");
        }
    }

    async function carregarUsuarios() {
        setCarregando(true);

        try {
            const resposta = await listarUsuario();
            setUsuarios(resposta);
        } catch (error) {
            console.error("Erro no carregamento:", error);
            alert("Não foi possível carregar os usuários.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarUsuarios();
    }, []);

    // Filtra os usuários de acordo com os campos de pesquisa
    const usuariosFiltrados = usuarios.filter((usuario) => {
        const correspondeBusca =
            usuario.nome.toLowerCase().includes(busca.toLowerCase()) ||
            usuario.email.toLowerCase().includes(busca.toLowerCase());

        const correspondeTipo =
            filtroTipo === "" ||
            usuario.tipoUsuario === filtroTipo;

        const correspondeStatus =
            filtroStatus === "" ||
            String(usuario.ativo) === filtroStatus;

        return correspondeBusca && correspondeTipo && correspondeStatus;
    });

    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className="conteudo-principal pagina-usuarios">

                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Usuários</h1>
                        <p>Cadastre, edite ou remova usuários do sistema.</p>
                    </div>

                    <MenuUsuario />
                </header>

                {/* FORMULÁRIO DE USUÁRIOS */}
                <section className="secao-usuarios">

                    <h2>{idEdicao !== null ? "Editar Usuário" : "Cadastrar Usuário"}</h2>

                    <form className="formulario-usuario" onSubmit={salvarUsuario}>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    type="text"
                                    id="nome"
                                    placeholder="Digite o nome completo"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="email">E-mail</label>
                                <input
                                    type="email"
                                    id="email"
                                    placeholder="Digite o e-mail"
                                    value={email}
                                    onChange={(e) => setemail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="tipo">Tipo de usuário</label>
                                <select
                                    id="tipo"
                                    value={tipoUsuario}
                                    onChange={(e) => setTipoUsuario(e.target.value)}
                                >
                                    <option value="Admin">Administrador</option>
                                    <option value="Usuario">Usuário</option>
                                </select>
                            </div>

                        </div>

                        <div className="coluna-formulario">

                            <div className="campo-formulario">
                                <label htmlFor="foto">Foto</label>
                                <label htmlFor="foto" className="campo-arquivo">
                                    <i className="fa-solid fa-download"></i>
                                    <span>
                                        {arquivoImagem ? arquivoImagem.name : "Selecione o arquivo desejado"}
                                    </span>
                                </label>
                                <input
                                    type="file"
                                    id="foto"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => setArquivoImagem(e.target.files?.[0] || null)}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="senha">Senha</label>
                                <input
                                    type="password"
                                    id="senha"
                                    placeholder={idEdicao !== null ? "Deixe em branco para manter a senha" : "Digite a senha"}
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    required={idEdicao === null}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    value={String(ativo)}
                                    onChange={(e) => setAtivo(e.target.value === "true")}
                                >
                                    <option value="true">Ativo</option>
                                    <option value="false">Inativo</option>
                                </select>
                            </div>

                            <div className="botoes-formulario">
                                <button
                                    type="button"
                                    className="botao-limpar"
                                    onClick={limparFormulario}
                                >
                                    {idEdicao !== null ? "Cancelar" : "Limpar"}
                                </button>

                                <button
                                    type="submit"
                                    className="botao-salvar"
                                    disabled={salvando}
                                >
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : idEdicao !== null ? "Atualizar Usuário" : "Salvar Usuário"}
                                </button>
                            </div>

                        </div>

                    </form>
                </section>

                {/* USUÁRIOS CADASTRADOS */}
                <section className="secao-usuarios usuarios-cadastrados">

                    <h2>Usuários Cadastrados</h2>

                    <div className="filtros-usuarios">

                        <div className="pesquisa-usuario">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                placeholder="Buscar por nome ou e-mail"
                            />
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-tipo">Tipo de usuário</label>
                            <select
                                id="filtro-tipo"
                                value={filtroTipo}
                                onChange={(e) => setFiltroTipo(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="Admin">Administrador</option>
                                <option value="Usuario">Usuário</option>
                            </select>
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-status">Status</label>
                            <select
                                id="filtro-status"
                                value={filtroStatus}
                                onChange={(e) => setFiltroStatus(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="true">Ativo</option>
                                <option value="false">Inativo</option>
                            </select>
                        </div>

                    </div>

                    {carregando ? (
                        <p>Carregando Usuários...</p>
                    ) : (
                        <div className="tabela-usuarios">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Email</th>
                                        <th>Tipo</th>
                                        <th>Status</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {usuariosFiltrados.map((usuario) => (
                                        <tr key={usuario.idUsuario}>
                                            <td>{usuario.nome}</td>
                                            <td>{usuario.email}</td>
                                            <td>{usuario.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}</td>
                                            <td className={usuario.ativo ? "status-ativo" : "status-inativo"}>
                                                {usuario.ativo ? "Ativo" : "Inativo"}
                                            </td>
                                            <td className="acoes">
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Editar"
                                                    onClick={() => selecionarUsuario(usuario)}
                                                >
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Excluir"
                                                    onClick={() => removerUsuario(usuario.idUsuario)}
                                                >
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {usuariosFiltrados.length === 0 && (
                                <p>Nenhum usuário encontrado.</p>
                            )}
                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default Usuarios;