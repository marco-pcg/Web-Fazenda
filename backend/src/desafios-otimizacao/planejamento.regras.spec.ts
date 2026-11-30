import { recomendarPlantio } from './planejamento.regras';
const milho = {
  id: 'milho',
  nome: 'Milho',
  areaPorUnidade: 2,
  aguaPorUnidade: 3,
  valorPorUnidade: 10,
  penalidadeRotacao: false,
};
describe('recomendarPlantio', () => {
  it('respeita simultaneamente água e área', () => {
    expect(recomendarPlantio(12, 7, [milho])).toMatchObject({
      quantidade: 2,
      aguaUsada: 6,
      areaUsada: 4,
      valorEstimado: 20,
    });
  });
  it('considera a penalidade de rotação ao comparar culturas', () => {
    const outra = { ...milho, id: 'outra', nome: 'Outra', valorPorUnidade: 9 };
    expect(
      recomendarPlantio(12, 12, [{ ...milho, penalidadeRotacao: true }, outra])
        ?.culturaId,
    ).toBe('outra');
  });
  it('desempata pelo menor consumo de água', () => {
    expect(
      recomendarPlantio(2, 5, [
        milho,
        { ...milho, id: 'seca', aguaPorUnidade: 1 },
      ])?.culturaId,
    ).toBe('seca');
  });
  it('aceita cultura sem consumo de água', () => {
    expect(
      recomendarPlantio(12, 0, [{ ...milho, aguaPorUnidade: 0 }])?.quantidade,
    ).toBe(6);
  });
  it('retorna null quando nenhuma cultura cabe', () => {
    expect(recomendarPlantio(1, 1, [milho])).toBeNull();
  });
});
