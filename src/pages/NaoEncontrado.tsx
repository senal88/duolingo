import { Link } from 'react-router-dom'
import { Botao } from '@/components/ui/Botao'
import { Cartao } from '@/components/ui/Primitivos'
import { BrandLockup } from '@/components/brand/Brand'

export default function NaoEncontrado() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 text-center">
      <BrandLockup />
      <Cartao className="w-full">
        <p className="eyebrow">Erro 404</p>
        <h1 className="mt-1 text-xl font-semibold">Essa tela não existe</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          O endereço pode ter mudado. A trilha continua no lugar de sempre.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link to="/">
            <Botao larguraTotal>Voltar à trilha</Botao>
          </Link>
          <Link to="/praticar">
            <Botao larguraTotal variante="quieto">
              Ir para a prática
            </Botao>
          </Link>
        </div>
      </Cartao>
    </div>
  )
}
