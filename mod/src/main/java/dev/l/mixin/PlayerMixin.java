package dev.l.mixin;

import dev.l.LLauncherMod;
import net.minecraft.entity.player.PlayerEntity;
import net.minecraft.text.Text;
import net.minecraft.util.Formatting;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(PlayerEntity.class)
public abstract class PlayerMixin {
    @Inject(method = "getDisplayName", at = @At("RETURN"), cancellable = true)
    private void l$tag(CallbackInfoReturnable<Text> cir) {
        PlayerEntity p = (PlayerEntity) (Object) this;
        if (LLauncherMod.USERS.contains(p.getGameProfile().getName().toLowerCase())) {
            cir.setReturnValue(Text.literal("\u24C1 ").formatted(Formatting.WHITE).append(cir.getReturnValue()));
        }
    }
}
