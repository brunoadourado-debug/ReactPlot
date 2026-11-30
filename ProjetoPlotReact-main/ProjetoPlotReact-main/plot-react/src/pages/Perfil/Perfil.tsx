import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import avatar from "../../assets/avatar.png";
import "./Perfil.css";
import { obterUsuario } from "../../services/sesseaoService";
import { atualizarUsuario, BuscarUsuarioPorId } from "../../api/usuarios";

function Perfil() {
    const usuarioLogado = obterUsuario();
    const idUsuarioLogado = usuarioLogado?.idUsuario ?? usuarioLogado?.id ?? usuarioLogado?.usuario;

    const inputFotoRef = useRef<HTMLInputElement | null>(null);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [fotoPerfil, setFotoPerfil] = useState("");
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
    const [previewFoto, setPreviewFoto] = useState<string>("");
    const [senha, setSenha] = useState("");

    // Guarda os dados originais para restaurar ao limpar/cancelar
    const [dadosOriginais, setDadosOriginais] = useState({
        nome: "",
        email: "",
        fotoPerfil: ""
    });

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        async function carregarPerfil() {
            if (!idUsuarioLogado) {
                setCarregando(false);
                return;
            }

            try {
                const usuario = await BuscarUsuarioPorId(Number(idUsuarioLogado));
                const nomeAtual = usuario.nome || "";
                const emailAtual = usuario.email || "";
                const fotoAtual = usuario.fotoPerfil || "";

                setNome(nomeAtual);
                setEmail(emailAtual);
                setFotoPerfil(fotoAtual);
                setPreviewFoto(fotoAtual);

                setDadosOriginais({
                    nome: nomeAtual,
                    email: emailAtual,
                    fotoPerfil: fotoAtual
                });
            } catch (error) {
                console.error("Erro ao carregar o perfil:", error);
                alert("Não foi possível carregar o perfil.");
            } finally {
                setCarregando(false);
            }
        }

        carregarPerfil();
    }, [idUsuarioLogado]);

    // Abre o seletor de arquivos ao clicar na foto ou no botão
    function abrirSeletorFoto() {
        inputFotoRef.current?.click();
    }

    // Lida com a seleção da imagem e gera a pré-visualização
    function selecionarFoto(evento: ChangeEvent<HTMLInputElement>) {
        const arquivo = evento.target.files?.[0];
        if (!arquivo) return;

        if (!arquivo.type.startsWith("image/")) {
            alert("Por favor, selecione apenas arquivos de imagem.");
            return;
        }

        setArquivoImagem(arquivo);

        const urlTemporaria = URL.createObjectURL(arquivo);
        setPreviewFoto(urlTemporaria);
    }

    // Restaura os dados originais do perfil e limpa senha/foto não salvas
    function limparFormulario() {
        setNome(dadosOriginais.nome);
        setEmail(dadosOriginais.email);
        setSenha("");
        setArquivoImagem(null);
        setPreviewFoto(dadosOriginais.fotoPerfil);

        if (inputFotoRef.current) {
            inputFotoRef.current.value = "";
        }
    }

    async function salvarPerfil(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!idUsuarioLogado || salvando) return;

        const dados = new FormData();
        dados.append("Nome", nome);
        dados.append("Email", email);

        if (senha) {
            dados.append("Senha", senha);
        }

        if (arquivoImagem) {
            dados.append("ArquivoImagem", arquivoImagem);
        }

        try {
            setSalvando(true);
            await atualizarUsuario(Number(idUsuarioLogado), dados);

            // Busca os dados atualizados para pegar a nova URL da foto salva no Cloudinary
            const usuarioAtualizado = await BuscarUsuarioPorId(Number(idUsuarioLogado));
            const nomeNovo = usuarioAtualizado.nome || "";
            const emailNovo = usuarioAtualizado.email || "";
            const fotoNova = usuarioAtualizado.fotoPerfil || "";

            setNome(nomeNovo);
            setEmail(emailNovo);
            setFotoPerfil(fotoNova);
            setPreviewFoto(fotoNova);

            // Atualiza os dados originais após salvar
            setDadosOriginais({
                nome: nomeNovo,
                email: emailNovo,
                fotoPerfil: fotoNova
            });

            alert("Perfil atualizado com sucesso!");
            setSenha("");
            setArquivoImagem(null);

            if (inputFotoRef.current) {
                inputFotoRef.current.value = "";
            }
        } catch (error) {
            console.error("Erro ao atualizar o perfil:", error);
            alert("Não foi possível salvar as alterações.");
        } finally {
            setSalvando(false);
        }
    }

    if (carregando) {
        return <p>Carregando perfil...</p>;
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Meu Perfil</h1>
                        <p>Edite suas informações pessoais.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="conteudo-perfil">
                    {/* FOTO DE PERFIL */}
                    <section className="foto-perfil">
                        <h2>Foto de perfil</h2>

                        <div
                            className="alterar-foto"
                            onClick={abrirSeletorFoto}
                            style={{ cursor: "pointer" }}
                            title="Clique para selecionar uma nova foto"
                        >
                            <img
                                src={previewFoto || avatar}
                                alt="Foto de perfil"
                            />

                            <button
                                type="button"
                                className="botao-foto"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    abrirSeletorFoto();
                                }}
                            >
                                <i className="fa-solid fa-camera"></i>
                            </button>

                            <input
                                ref={inputFotoRef}
                                type="file"
                                id="arquivo-foto"
                                accept="image/*"
                                hidden
                                onChange={selecionarFoto}
                            />
                        </div>

                        <p>
                            {arquivoImagem
                                ? `Selecionado: ${arquivoImagem.name}`
                                : "Clique para alterar sua foto"}
                        </p>
                    </section>

                    {/* DADOS PESSOAIS */}
                    <section className="dados-pessoais">
                        <h2>Dados pessoais</h2>

                        <form className="formulario-perfil" onSubmit={salvarPerfil}>
                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    type="text"
                                    id="nome"
                                    name="nome"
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
                                    name="email"
                                    placeholder="Digite o e-mail"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="senha">Senha</label>
                                <input
                                    type="password"
                                    id="senha"
                                    name="senha"
                                    placeholder="Deixe em branco para manter a senha"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                />
                            </div>

                            <div className="botoes-formulario">
                                <button
                                    type="button"
                                    className="botao-limpar"
                                    onClick={limparFormulario}
                                >
                                    Limpar
                                </button>

                                <button
                                    type="submit"
                                    className="botao-salvar"
                                    disabled={salvando}
                                >
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar Informações"}
                                </button>
                            </div>
                        </form>
                    </section>
                </section>
            </main>
        </div>
    );
}

export default Perfil;