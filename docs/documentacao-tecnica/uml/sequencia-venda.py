from pathlib import Path
from html import escape
import cairosvg
p=Path(__file__).parent
W,H=1600,1240
s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><marker id="a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#586761"/></marker></defs><rect width="100%" height="100%" fill="white"/>']
def txt(x,y,t,size=14,anchor='middle',bold=False): s.append(f'<text x="{x}" y="{y}" font-family="DejaVu Sans, sans-serif" font-size="{size}" text-anchor="{anchor}" font-weight="{"bold" if bold else "normal"}" fill="#1F3D36">{escape(t)}</text>')
def line(x,y,x2,y2,dash=False,arrow=False): s.append(f'<line x1="{x}" y1="{y}" x2="{x2}" y2="{y2}" stroke="#586761" stroke-width="1.5" {"stroke-dasharray=\"6 5\"" if dash else ""} {"marker-end=\"url(#a)\"" if arrow else ""}/>')
xs=[100,300,510,730,970,1220,1470]; names=['Operador / Admin','NovaVenda.jsx','VendaController','VendaService','Repositórios','MySQL / triggers','RecalculoAlertas']
txt(800,36,'Mercato | Sequência — registrar venda',25,bold=True)
for x,n in zip(xs,names):
 s.append(f'<rect x="{x-94}" y="62" width="188" height="48" rx="4" fill="#EFECE4" stroke="#1F3D36"/>');txt(x,91,n,13,bold=True);line(x,110,x,1195,True)
def msg(a,b,y,t,ret=False):
 x,x2=xs[a],xs[b];line(x,y,x2,y,ret,True);txt((x+x2)/2,y-8,t,12)
def frame(x,y,w,h,label):
 s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#1F3D36" stroke-width="1.5"/>');s.append(f'<rect x="{x}" y="{y}" width="{min(w,440)}" height="25" fill="#EFECE4"/>');txt(x+8,y+17,label,13,'start',True)
msg(0,1,150,'Finalizar venda');msg(1,2,190,'POST /api/vendas');msg(2,3,230,'registrar(req, id, admin)');txt(510,250,'@Valid + autenticação antes do serviço',11)
frame(635,264,720,790,'region  Transação Spring (@Transactional)')
msg(3,4,312,'Validar cliente (se informado) e pagamento');msg(3,4,357,'bloquearPorId (ordem de ID)');msg(4,5,397,'SELECT ... FOR UPDATE');msg(5,4,437,'Produto / saldo',True);msg(4,3,475,'Dados dos produtos',True)
frame(640,500,710,500,'alt  Validações de negócio')
txt(650,540,'[válidas: cliente, pagamento, itens, estoque, desconto e total]',12,'start')
msg(3,4,580,'criar(...)');msg(4,5,620,'INSERT venda');frame(645,643,700,187,'loop  Para cada item');msg(3,4,685,'incluirItem(...)');msg(4,5,725,'INSERT item + trigger total');msg(3,4,765,'movimentar(...) [se físico]');msg(4,5,805,'INSERT saída + triggers de estoque');txt(740,853,'Publicar DadosAlteradosEvent e consultar detalhe',12,'start');line(640,875,1350,875,True);txt(650,899,'[inválidas ou falha de persistência]',12,'start');txt(740,935,'Lançar exceção → rollback (sem confirmação)',12,'start');msg(3,2,974,'Regra inválida: HTTP 422 (tratador)',True)
txt(740,1031,'Commit somente no caminho de sucesso',13,'start',True)
msg(3,6,1090,'Após commit: listener recebe evento e recalcula alertas');msg(3,2,1130,'Detalhe (sucesso)',True);msg(2,1,1170,'HTTP 201 / JSON',True);txt(800,1220,'No caminho de rejeição, a interface recebe o erro; não há HTTP 201 nem evento pós-commit.',13)
s.append('</svg>');svg=''.join(s);(p/'sequencia-venda.svg').write_text(svg);cairosvg.svg2png(bytestring=svg.encode(),write_to=str(p/'sequencia-venda.png'))
