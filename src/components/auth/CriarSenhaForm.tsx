import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { AuthShell } from '@/src/components/auth/AuthShell';
import { CampoSenha } from '@/src/components/auth/CampoSenha';
import { useSessao } from '@/src/contexts/SessaoContext';
import { criarSenhaSchema, type CriarSenhaDados } from '@/src/validators/senha';

export function CriarSenhaForm() {
  const { criarSenha } = useSessao();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CriarSenhaDados>({
    resolver: zodResolver(criarSenhaSchema),
    defaultValues: { senha: '', confirmacao: '' },
  });

  const enviar = handleSubmit(async ({ senha }) => {
    await criarSenha(senha);
  });

  return (
    <AuthShell titulo="Criar senha" subtitulo="Escolha uma senha para proteger o app">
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
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="confirmacao"
        render={({ field: { value, onChange, onBlur } }) => (
          <CampoSenha
            id="confirmacao"
            rotulo="Repita a senha"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            erro={errors.confirmacao?.message}
            returnKeyType="done"
            onSubmitEditing={enviar}
          />
        )}
      />
      <Button className="mt-2 h-[52px]" onPress={enviar} disabled={isSubmitting}>
        <Text>{isSubmitting ? 'Criando…' : 'Criar senha'}</Text>
      </Button>
      <Text className="mt-4 text-center text-sm text-muted-foreground">
        Guarde bem esta senha. Ela não pode ser recuperada sem apagar os dados do app.
      </Text>
    </AuthShell>
  );
}