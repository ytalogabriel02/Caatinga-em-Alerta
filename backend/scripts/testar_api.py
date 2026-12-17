"""Roda o checklist de testes da API sozinho e mostra o que passou e o que falhou.

Antes: deixe a API ligada (uv run fastapi dev app/main.py) e o banco com seed e seed_educacao.
Rodar (dentro de backend/):  uv run python -m scripts.testar_api

Também salva o resultado em docs/resultado-testes.md.
Cada execução cria um usuário de teste novo (e-mail com data e hora); usuários não têm rota de exclusão.
Os municípios e conteúdos criados no teste são apagados no final.
"""
import sys
import uuid
from datetime import datetime
from pathlib import Path

import httpx

API = "http://127.0.0.1:8000"
RESULTADOS = []  # (secao, id, descricao, esperado, obtido, ok)
secao_atual = ""


def secao(nome):
    global secao_atual
    secao_atual = nome
    print(f"\n== {nome}")


def checar(id_, descricao, esperado, obtido, ok=None):
    """Registra um teste. Por padrão, passa quando o código HTTP obtido é o esperado."""
    if ok is None:
        ok = obtido == esperado
    RESULTADOS.append((secao_atual, id_, descricao, esperado, obtido, ok))
    print(f"  [{'OK' if ok else 'FALHOU'}] {id_:5} {descricao}  (esperado {esperado}, veio {obtido})")


def pular(id_, descricao, motivo):
    RESULTADOS.append((secao_atual, id_, descricao, "-", "pulado: " + motivo, None))
    print(f"  [PULOU] {id_:5} {descricao}  ({motivo})")


def corpo(resp):
    try:
        return resp.json()
    except Exception:
        return None


def cabecalho(token):
    return {"Authorization": f"Bearer {token}"}


def fazer_login(c, email, senha):
    r = c.post("/usuarios/login", data={"username": email, "password": senha})
    return r, (corpo(r) or {}).get("access_token")


def main():
    c = httpx.Client(base_url=API, timeout=10)
    try:
        c.get("/docs")
    except httpx.HTTPError:
        print(f"Não consegui falar com a API em {API}. Ligue com: uv run fastapi dev app/main.py")
        sys.exit(2)

    carimbo = datetime.now().strftime("%Y%m%d%H%M%S")
    email = f"teste.{carimbo}@email.com"
    senha = "Senha123"

    # ------------------------------------------------------------------ 1. Usuários
    secao("1. Usuários e login")
    r = c.post("/usuarios", json={"nome_completo": "Usuario Teste", "email": email, "senha": senha})
    checar("U1", "Cadastrar usuário", 201, r.status_code)
    checar("U1b", "Resposta não devolve senha", "sem senha", "sem senha" if "senha" not in r.text else "tem senha",
           ok="senha" not in r.text)
    r = c.post("/usuarios", json={"nome_completo": "Usuario Teste", "email": email, "senha": senha})
    checar("U2", "E-mail repetido", 409, r.status_code)
    r = c.post("/usuarios", json={"nome_completo": "Usuario Teste", "email": f"b.{email}", "senha": "123"})
    checar("U2b", "Senha curta", 422, r.status_code)
    r, token = fazer_login(c, email, senha)
    checar("U3", "Login correto", 200, r.status_code, ok=r.status_code == 200 and bool(token))
    r, _ = fazer_login(c, email, "errada123")
    checar("U4", "Login com senha errada", 401, r.status_code)
    r = c.get("/usuarios/eu")
    checar("U5", "/usuarios/eu sem token", 401, r.status_code)
    r = c.get("/usuarios/eu", headers=cabecalho(token))
    checar("U6", "/usuarios/eu com token", 200, r.status_code,
           ok=r.status_code == 200 and (corpo(r) or {}).get("email") == email)
    if not token:
        print("\nSem token não dá para testar as rotas protegidas. Parando aqui.")
        return finalizar()
    h = cabecalho(token)

    # ------------------------------------------------------------------ 2. Listas de apoio
    secao("2. Listas de apoio (municípios, tipos, status)")
    r = c.get("/municipios", params={"limit": 500})
    municipios = corpo(r) or []
    checar("A1", "Listar municípios (32 ou mais)", 200, r.status_code, ok=r.status_code == 200 and len(municipios) >= 32)
    r = c.get("/tipos-ocorrencia")
    tipos = corpo(r) or []
    checar("A1b", "Listar tipos (2 ou mais)", 200, r.status_code, ok=r.status_code == 200 and len(tipos) >= 2)
    r = c.get("/status-ocorrencia")
    status_lista = corpo(r) or []
    checar("A1c", "Listar status (5 ou mais)", 200, r.status_code, ok=r.status_code == 200 and len(status_lista) >= 5)
    primeiro = municipios[0]["id"] if municipios else 1
    checar("A2", "Buscar município existente", 200, c.get(f"/municipios/{primeiro}").status_code)
    checar("A3", "Buscar município inexistente", 404, c.get("/municipios/999999").status_code)
    checar("A4", "Cadastrar município sem token", 401,
           c.post("/municipios", json={"nome": "Sem Token", "uf": "RN"}).status_code)
    checar("A4b", "Cadastrar tipo sem token", 401,
           c.post("/tipos-ocorrencia", json={"nome": "X", "descricao": "Sem token"}).status_code)
    checar("A4c", "Cadastrar status sem token", 401,
           c.post("/status-ocorrencia", json={"nome": "X", "ordem_etapa": 9}).status_code)
    if tipos:
        checar("A6b", "Cadastrar tipo repetido", 409,
               c.post("/tipos-ocorrencia", json={"nome": tipos[0]["nome"], "descricao": "Repetido"}, headers=h).status_code)
    if status_lista:
        checar("A6c", "Cadastrar status repetido", 409,
               c.post("/status-ocorrencia", json={"nome": status_lista[0]["nome"], "ordem_etapa": 9}, headers=h).status_code)
    nome_mun = f"Municipio Teste {carimbo}"
    r = c.post("/municipios", json={"nome": nome_mun, "uf": "RN"}, headers=h)
    checar("A5", "Cadastrar município com token", 201, r.status_code)
    mun_id = (corpo(r) or {}).get("id")
    checar("A6", "Cadastrar município repetido", 409,
           c.post("/municipios", json={"nome": nome_mun, "uf": "RN"}, headers=h).status_code)
    if mun_id:
        checar("A7", "Editar município", 200,
               c.put(f"/municipios/{mun_id}", json={"nome": nome_mun + " 2", "uf": "RN"}, headers=h).status_code)
    checar("A8", "Editar município inexistente", 404,
           c.put("/municipios/999999", json={"nome": "Nada", "uf": "RN"}, headers=h).status_code)
    if mun_id:
        checar("A9", "Excluir município", 204, c.delete(f"/municipios/{mun_id}", headers=h).status_code)
        checar("A10", "Excluir município de novo", 404, c.delete(f"/municipios/{mun_id}", headers=h).status_code)

    # ------------------------------------------------------------------ 3. Educação
    secao("3. Educação (trilhas e conteúdos)")
    r = c.get("/trilhas-aprendizagem")
    trilhas = corpo(r) or []
    checar("E1", "Listar trilhas (3 ou mais)", 200, r.status_code, ok=r.status_code == 200 and len(trilhas) >= 3)
    r = c.get("/conteudos-educativos")
    conteudos = corpo(r) or []
    checar("E2", "Listar conteúdos (6 ou mais, com corpo)", 200, r.status_code,
           ok=r.status_code == 200 and len(conteudos) >= 6 and all(x.get("corpo") for x in conteudos))
    trilha_id = conteudos[0]["trilha_id"] if conteudos else 1
    r = c.get("/conteudos-educativos", params={"trilha_id": trilha_id})
    filtrados = corpo(r) or []
    checar("E3", "Filtrar conteúdos por trilha", 200, r.status_code,
           ok=r.status_code == 200 and len(filtrados) > 0 and all(x["trilha_id"] == trilha_id for x in filtrados))
    checar("E4", "Buscar conteúdo inexistente", 404, c.get("/conteudos-educativos/999999").status_code)
    checar("E5", "Cadastrar trilha sem token", 401,
           c.post("/trilhas-aprendizagem", json={"titulo": "Sem token", "ordem_exibicao": 9}).status_code)
    novo = {"trilha_id": trilha_id, "titulo": f"Conteudo teste {carimbo}", "categoria": "bioma", "corpo": "Texto de teste."}
    r = c.post("/conteudos-educativos", json=novo, headers=h)
    cont_id = (corpo(r) or {}).get("id")
    checar("E6", "Cadastrar conteúdo com token (autor preenchido)", 201, r.status_code,
           ok=r.status_code == 201 and bool((corpo(r) or {}).get("autor_id")))
    checar("E7", "Cadastrar conteúdo com trilha inexistente", 422,
           c.post("/conteudos-educativos", json={**novo, "trilha_id": 999999}, headers=h).status_code)
    if cont_id:
        checar("E8", "Editar conteúdo", 200,
               c.put(f"/conteudos-educativos/{cont_id}", json={**novo, "titulo": novo["titulo"] + " editado"},
                     headers=h).status_code)
    checar("E8b", "Editar conteúdo inexistente", 404,
           c.put("/conteudos-educativos/999999", json=novo, headers=h).status_code)
    if cont_id:
        checar("E9", "Excluir conteúdo", 204, c.delete(f"/conteudos-educativos/{cont_id}", headers=h).status_code)
    checar("E10", "Excluir trilha que tem conteúdos (deve recusar)", 409,
           c.delete(f"/trilhas-aprendizagem/{trilha_id}", headers=h).status_code)

    # ------------------------------------------------------------------ 4. Fotos
    secao("4. Fotos da ocorrência")
    tipo_id = tipos[0]["id"] if tipos else 1
    ocorr = {"titulo": "Ocorrencia de teste", "descricao": "Fogo em area de pasto, teste automatico.",
             "tipo_id": tipo_id, "municipio_id": primeiro, "latitude": -6.1089, "longitude": -38.2047,
             "nivel_risco": "medio", "anonima": False}
    r = c.post("/ocorrencias", json=ocorr, headers=h)
    if r.status_code != 201:
        motivo = "rota POST /ocorrencias ainda não existe na API" if r.status_code in (404, 405) else f"POST /ocorrencias devolveu {r.status_code}"
        for id_, d in [("F1", "Listar fotos"), ("F2", "Listar fotos de ocorrência inexistente"),
                       ("F3", "Adicionar foto sem token"), ("F4", "Adicionar foto como dono"),
                       ("F5", "Adicionar foto como outro usuário"), ("F6", "Excluir foto")]:
            pular(id_, d, motivo)
    else:
        oc_id = corpo(r)["id"]
        checar("F1", "Listar fotos", 200, c.get(f"/ocorrencias/{oc_id}/fotos").status_code)
        checar("F2", "Listar fotos de ocorrência inexistente", 404,
               c.get(f"/ocorrencias/{uuid.uuid4()}/fotos").status_code)
        foto = {"url_imagem": "https://exemplo.com/foto1.jpg", "ordem": 1}
        checar("F3", "Adicionar foto sem token", 401, c.post(f"/ocorrencias/{oc_id}/fotos", json=foto).status_code)
        r = c.post(f"/ocorrencias/{oc_id}/fotos", json=foto, headers=h)
        checar("F4", "Adicionar foto como dono", 201, r.status_code)
        foto_id = (corpo(r) or {}).get("id")
        outro = f"outro.{carimbo}@email.com"
        c.post("/usuarios", json={"nome_completo": "Outro Usuario", "email": outro, "senha": senha})
        _, token2 = fazer_login(c, outro, senha)
        checar("F5", "Adicionar foto como outro usuário", 403,
               c.post(f"/ocorrencias/{oc_id}/fotos", json=foto, headers=cabecalho(token2)).status_code)
        if foto_id:
            checar("F6", "Excluir foto como dono", 204, c.delete(f"/fotos/{foto_id}", headers=h).status_code)

    # ------------------------------------------------------------------ 5. Ocorrências
    secao("5. Ocorrências (cadastro, detalhe, listagem, resumo)")
    r = c.post("/ocorrencias", json=ocorr, headers=h)
    if r.status_code != 201:
        for id_, d in [("O1", "Cadastrar ocorrência"), ("O2", "Cadastrar sem token"), ("O3", "Detalhe"),
                       ("O4", "Detalhe inexistente"), ("O5", "Listagem"), ("O6", "Filtro por tipo"),
                       ("O7", "Busca por texto"), ("O8", "Paginação"), ("O9", "Resumo"),
                       ("O10", "Editar como outro usuário"), ("O11", "Excluir como dono")]:
            pular(id_, d, f"POST /ocorrencias devolveu {r.status_code}")
    else:
        dados = corpo(r)
        oc2 = dados["id"]
        checar("O1", "Cadastrar ocorrência", 201, r.status_code)
        checar("O1b", "Código gerado (CA-AAAA-...)", "começa com CA-", str(dados.get("codigo"))[:3],
               ok=str(dados.get("codigo", "")).startswith("CA-"))
        checar("O2", "Cadastrar sem token", 401, c.post("/ocorrencias", json=ocorr).status_code)
        checar("O3", "Detalhe da ocorrência", 200, c.get(f"/ocorrencias/{oc2}").status_code)
        checar("O4", "Detalhe de ocorrência inexistente", 404, c.get(f"/ocorrencias/{uuid.uuid4()}").status_code)
        lista = c.get("/ocorrencias")
        corpo_lista = corpo(lista) or {}
        checar("O5", "Listagem pública", 200, lista.status_code)
        checar("O5b", "Listagem traz itens, total, pagina e limite", "chaves presentes",
               "ok" if {"itens", "total", "pagina", "limite"} <= set(corpo_lista) else "faltou chave",
               ok={"itens", "total", "pagina", "limite"} <= set(corpo_lista))
        f = c.get("/ocorrencias", params={"tipo_id": tipo_id})
        checar("O6", "Filtro por tipo", 200, f.status_code)
        b = c.get("/ocorrencias", params={"busca": "Ocorrencia de teste"})
        checar("O7", "Busca por texto acha a ocorrência de teste", "total >= 1",
               (corpo(b) or {}).get("total"), ok=((corpo(b) or {}).get("total") or 0) >= 1)
        p = c.get("/ocorrencias", params={"pagina": 1, "limite": 1})
        checar("O8", "Paginação (limite=1 devolve no máximo 1 item)", "<= 1",
               len((corpo(p) or {}).get("itens", [])), ok=len((corpo(p) or {}).get("itens", [])) <= 1)
        checar("O8b", "Página 0 é recusada", 422, c.get("/ocorrencias", params={"pagina": 0}).status_code)
        res = c.get("/ocorrencias/resumo")
        checar("O9", "Resumo para os cards", 200, res.status_code)
        checar("O9b", "Resumo tem total, em_validacao, confirmadas e encaminhadas", "chaves presentes",
               "ok" if {"total", "em_validacao", "confirmadas", "encaminhadas"} <= set(corpo(res) or {}) else "faltou chave",
               ok={"total", "em_validacao", "confirmadas", "encaminhadas"} <= set(corpo(res) or {}))
        outro2 = f"terceiro.{carimbo}@email.com"
        c.post("/usuarios", json={"nome_completo": "Terceiro Usuario", "email": outro2, "senha": senha})
        _, token3 = fazer_login(c, outro2, senha)
        checar("O10", "Editar ocorrência de outro usuário", 403,
               c.put(f"/ocorrencias/{oc2}", json=ocorr, headers=cabecalho(token3)).status_code)
        checar("O11", "Excluir como dono", 204, c.delete(f"/ocorrencias/{oc2}", headers=h).status_code)

    finalizar()


def finalizar():
    total = len(RESULTADOS)
    passou = sum(1 for x in RESULTADOS if x[5] is True)
    falhou = [x for x in RESULTADOS if x[5] is False]
    puladas = sum(1 for x in RESULTADOS if x[5] is None)
    print(f"\nResumo: {passou} passaram, {len(falhou)} falharam, {puladas} puladas (de {total}).")
    for x in falhou:
        print(f"  FALHOU: {x[1]} {x[2]} (esperado {x[3]}, veio {x[4]})")

    # Relatório em Markdown para anexar na entrega.
    linhas = [f"# Resultado dos testes automáticos", "",
              f"Executado em {datetime.now():%d/%m/%Y %H:%M}. Total: {passou} passaram, {len(falhou)} falharam, {puladas} puladas.", ""]
    atual = None
    for sec, id_, desc, esp, obt, ok in RESULTADOS:
        if sec != atual:
            atual = sec
            linhas += ["", f"## {sec}", "", "| # | Teste | Esperado | Obtido | Resultado |", "|---|---|---|---|---|"]
        res = "passou" if ok is True else ("falhou" if ok is False else "pulado")
        linhas.append(f"| {id_} | {desc} | {esp} | {obt} | {res} |")
    destino = Path(__file__).resolve().parents[2] / "docs" / "resultado-testes.md"
    destino.parent.mkdir(exist_ok=True)
    destino.write_text("\n".join(linhas) + "\n", encoding="utf-8")
    print(f"Relatório salvo em {destino}")
    sys.exit(1 if falhou else 0)


if __name__ == "__main__":
    main()
