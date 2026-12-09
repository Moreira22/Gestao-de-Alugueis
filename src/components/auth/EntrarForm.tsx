import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { AuthShell } from '@/src/components/auth/AuthShell';
import { CampoSenha } from '@/src/components/auth/CampoSenha';
import { useSessao } from '@/src/contexts/SessaoContext';
import { entrarSchema, type EntrarDados } from '@/src/validators/senha';

export function EntrarForm() {
  const { entrar, entrarComBiometria, biometria, segundosDeBloqueio } = useSessao();
  const [erro, setErro] = useState('');
  const [bloqueio, setBloqueio] = useState(0);
  const bloqueado = bloqueio > 0;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EntrarDados>({
    resolver: zodResolver(entrarSchema),
    defaultValues: { senha: '' },
  });

  // Se o app foi reaberto durante um bloqueio, retoma a contagem
  useEffect(() => {
    segundosDeBloqueio().then(setBloqueio);
  }, []);

  useEffect(() => {
    if (!bloqueado) return;
    const t = setInterval(() => setBloqueio((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [bloqueado]);

  const enviar = handleSubmit(async ({ senha }) => {
    setErro('');
    const r = await entrar(senha);
    if (r.ok) return;
    reset({ senha: '' });
    if (r.motivo === 'bloqueado') {
      setBloqueio(r.segundos);
      return;
    }
    setErro(
      r.tentativasRestantes === 1
        ? 'Senha incorreta. Resta 1 tentativa.'
        : `Senha incorreta. Restam ${r.tentativasRestantes} tentativas.`
    );
  });

  return (
    <AuthShell titulo="Aluguéis" subtitulo="Entre para ver seus imóveis">
      <Controller
        control={control}
        name="senha"
        render={({ field: { value, onChange, onBlur } }) => (
          <CampoSenha
            id="senha"
            rotulo="Senha"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            erro={errors.senha?.message}
            returnKeyType="done"
            onSubmitEditing={enviar}
            editable={!bloqueado}
          />
        )}
      />
      {bloqueado ? (
        <Text className="mb-2 text-sm text-destructive">
          Muitas tentativas. Tente de novo em {bloqueio} segundos.
        </Text>
      ) : erro ? (
        <Text className="mb-2 text-sm text-destructive">{erro}</Text>
      ) : null}

      <Button className="mt-2 h-[52px]" onPress={enviar} disabled={isSubmitting || bloqueado}>
        <Text>{bloqueado ? `Aguarde ${bloqueio} s` : 'Entrar'}</Text>
      </Button>

      {biometria.disponivel && biometria.ativa ? (
        <Button variant="outline" className="mt-3 h-[52px]" onPress={entrarComBiometria}>
          <Text>Entrar com digital</Text>
        </Button>
      ) : null}
    </AuthShell>
  );
}