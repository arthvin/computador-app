"use client";
import React, { useState, useEffect, useCallback } from "react";
import { api } from "@/api/api";

type Periferico = { nome: string };
type Computador = {
  nome: string;
  cor: string;
  dataDeFabricacao: number;
  perifericos: Periferico[];
};

export default function ComputerManager() {
  const [computadores, setComputadores] = useState<Computador[]>([]);
  const [nome, setNome] = useState("");
  const [cor, setCor] = useState("");
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [novaCor, setNovaCor] = useState<{ [key: string]: string }>({});
  const [perifericoNome, setPerifericoNome] = useState<{ [key: string]: string }>({});

  const fetchComputadores = useCallback(async () => {
    try {
      const res = await api.get<Computador[]>("");
      setComputadores(res.data);
    } catch (error) {
      console.error("Erro ao buscar computadores:", error);
      alert("Não foi possível carregar os computadores.");
    }
  }, []);

  useEffect(() => {
    fetchComputadores();
  }, [fetchComputadores]);

  const criarComputador = async () => {
    if (!nome || !cor) {
      alert("Preencha nome e cor");
      return;
    }
    try {
      await api.post("/create", { nome, cor, dataDeFabricacao: ano });
      setNome("");
      setCor("");
      setAno(new Date().getFullYear());
      fetchComputadores();
    } catch (error) {
      console.error("Erro ao criar computador:", error);
      alert("Não foi possível criar o computador.");
    }
  };

  const deletarComputador = async (nome: string) => {
    try {
      await api.delete(`/${nome}`);
      fetchComputadores();
    } catch (error) {
      console.error("Erro ao deletar computador:", error);
      alert("Não foi possível deletar o computador.");
    }
  };

  const atualizarComputador = async (nome: string) => {
    const cor = novaCor[nome];
    if (!cor) return;
    try {
      await api.patch(`/${nome}`, { cor });
      setNovaCor((prev) => ({ ...prev, [nome]: "" }));
      fetchComputadores();
    } catch (error) {
      console.error("Erro ao atualizar computador:", error);
      alert("Não foi possível atualizar a cor do computador.");
    }
  };

  const adicionarPeriferico = async (computerName: string) => {
    const nomeP = perifericoNome[computerName];
    if (!nomeP) {
      alert("Digite o nome do periférico");
      return;
    }
    try {
      await api.post(`/${computerName}/periferico`, { perifericoNome: nomeP });
      setPerifericoNome((prev) => ({ ...prev, [computerName]: "" }));
      fetchComputadores();
    } catch (error) {
      console.error("Erro ao adicionar periférico:", error);
      alert("Não foi possível adicionar o periférico.");
    }
  };

  const removerPeriferico = async (computerName: string, perifericoName: string) => {
    try {
      await api.delete(`/${computerName}/periferico/${perifericoName}`);
      fetchComputadores();
    } catch (error) {
      console.error("Erro ao remover periférico:", error);
      alert("Não foi possível remover o periférico.");
    }
  };

  return (
    <div className="w-full p-6 bg-gray-300 min-h-screen text-black">
      <h1 className="mb-8 text-center text-gray-900">
        Gerenciador de Computadores
      </h1>

      <div className="w-full mb-6 flex flex-col gap-2 p-4 border rounded-lg bg-white">
        <input
          className="border p-2 flex-1 rounded-md"
          placeholder="Nome do Computador"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <div className="flex w-full gap-2">
          <input
            className="border p-2 flex-1 rounded-md"
            placeholder="Cor"
            value={cor}
            onChange={(e) => setCor(e.target.value)}
          />
          <input
            className="border p-2 w-full rounded-md"
            type="number"
            value={ano}
            onChange={(e) => setAno(Number(e.target.value))}
          />
        </div>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-md"
          onClick={criarComputador}
        >
          Criar
        </button>
      </div>

      <h2 className="mb-4 text-gray-800">Computadores Cadastrados</h2>
      <ul className="space-y-4">
        {computadores.length > 0 ? (
          computadores.map((computer) => (
            <li key={computer.nome} className="border p-4 rounded-lg bg-white">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="text-gray-800">{computer.nome}</h3>
                  <p className="text-gray-600">
                    Cor: <span>{computer.cor}</span>, Fabricação:{" "}
                    <span>{computer.dataDeFabricacao}</span>
                  </p>
                </div>
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded-md"
                  onClick={() => deletarComputador(computer.nome)}
                >
                  Excluir
                </button>
              </div>

              <div className="mb-3 p-2 bg-gray-50 rounded-md">
                <p className="text-gray-700 mb-1">Periféricos:</p>
                <div className="flex flex-wrap gap-2">
                  {computer.perifericos?.length > 0 ? (
                    computer.perifericos.map((p) => (
                      <span
                        key={p.nome}
                        className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full flex items-center gap-1"
                      >
                        {p.nome}
                        <button
                          className="bg-red-400 text-white rounded-full w-4 h-4 flex items-center justify-center"
                          onClick={() => removerPeriferico(computer.nome, p.nome)}
                        >
                          x
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500">Nenhum periférico</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                <input
                  className="border p-2 flex-1 rounded-md text-black"
                  placeholder="Nova cor"
                  value={novaCor[computer.nome] || ""}
                  onChange={(e) =>
                    setNovaCor((prev) => ({
                      ...prev,
                      [computer.nome]: e.target.value,
                    }))
                  }
                />
                <button
                  className="bg-yellow-500 text-white px-4 py-2 rounded-md"
                  onClick={() => atualizarComputador(computer.nome)}
                  disabled={!novaCor[computer.nome]}
                >
                  Atualizar Cor
                </button>
              </div>

              <div className="flex gap-2 items-center mt-2">
                <input
                  className="border p-1 flex-1 rounded-md text-black"
                  placeholder="Nome do periférico"
                  value={perifericoNome[computer.nome] || ""}
                  onChange={(e) =>
                    setPerifericoNome((prev) => ({
                      ...prev,
                      [computer.nome]: e.target.value,
                    }))
                  }
                />
                <button
                  className="bg-green-600 text-white px-3 py-1 rounded-md"
                  onClick={() => adicionarPeriferico(computer.nome)}
                >
                  Adicionar
                </button>
              </div>
            </li>
          ))
        ) : (
          <p className="text-center text-gray-500">
            Nenhum computador cadastrado. Crie um novo acima!
          </p>
        )}
      </ul>
    </div>
  );
}
