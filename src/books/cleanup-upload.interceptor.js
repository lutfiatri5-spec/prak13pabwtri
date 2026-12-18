import { Injectable } from '@nestjs/common';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { deleteStoredFile } from './upload.config';

// Menghapus file yang sudah tersimpan jika request ternyata ditolak (422, 404, dll.)
@Injectable()
export class CleanupUploadInterceptor {
  intercept(context, next) {
    const request = context.switchToHttp().getRequest();
    return next.handle().pipe(
      catchError((error) => {
        deleteStoredFile(request.file?.path);
        return throwError(() => error);
      }),
    );
  }
}
