CREATE TABLE `usuarios` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text,
	`email` text,
	`senha_hash` text,
	`criado_em` text NOT NULL,
	`atualizado_em` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `imoveis` (
	`id` text PRIMARY KEY NOT NULL,
	`usuario_id` text NOT NULL,
	`tipo` text NOT NULL,
	`numero` text NOT NULL,
	`nome` text,
	`atualizado_em` text NOT NULL,
	`excluido_em` text,
	FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `imoveis_usuario_idx` ON `imoveis` (`usuario_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `imoveis_unico_ativo` ON `imoveis` (`usuario_id`,`tipo`,`numero`) WHERE "imoveis"."excluido_em" is null;--> statement-breakpoint
CREATE TABLE `inquilinos` (
	`id` text PRIMARY KEY NOT NULL,
	`usuario_id` text NOT NULL,
	`imovel_id` text NOT NULL,
	`nome` text NOT NULL,
	`responsavel` text,
	`atualizado_em` text NOT NULL,
	`excluido_em` text,
	FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`imovel_id`) REFERENCES `imoveis`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `inquilinos_imovel_idx` ON `inquilinos` (`imovel_id`);--> statement-breakpoint
CREATE TABLE `comprovantes` (
	`id` text PRIMARY KEY NOT NULL,
	`usuario_id` text NOT NULL,
	`inquilino_id` text NOT NULL,
	`data_referencia` text NOT NULL,
	`status` text NOT NULL,
	`tipo` text NOT NULL,
	`caminho_arquivo` text NOT NULL,
	`atualizado_em` text NOT NULL,
	`excluido_em` text,
	FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`inquilino_id`) REFERENCES `inquilinos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `comprovantes_inquilino_idx` ON `comprovantes` (`inquilino_id`,`data_referencia`);