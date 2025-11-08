import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // For TCP microservices, we might want to skip JWT auth or handle it differently
    // For now, we'll allow it for TCP requests
    const type = context.getType();
    if (type === 'rpc') {
      // TCP microservice - can skip JWT for now or implement custom auth
      return true;
    }
    return super.canActivate(context);
  }
}

