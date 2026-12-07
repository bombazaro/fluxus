import { Href } from 'expo-router';

/** O pedaço do roteador que o botão de voltar usa (facilita testar sem o Expo Router). */
export interface RoteadorVoltar {
  canGoBack(): boolean;
  back(): void;
  replace(destino: Href): void;
}

/**
 * Volta para a tela anterior. Se não há anterior (a página abriu direto nesta tela, como na
 * volta do login do Google, ou foi recarregada), `back()` não faz nada e o botão parece quebrado:
 * nesse caso vai para a tela de destino.
 */
export function voltarOuIrPara(roteador: RoteadorVoltar, destino: Href = '/'): void {
  if (roteador.canGoBack()) roteador.back();
  else roteador.replace(destino);
}
