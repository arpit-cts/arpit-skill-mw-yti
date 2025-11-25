import {Context, convertBase64ToFile, downloadFile} from '@matterway/sdk';
import {uint8ToBase64} from 'shared/utils';

export async function downloadFileStep(
  ctx: Context,
  pdf: Uint8Array,
  companyName: string,
) {
  console.log('step: downloadFileStep start');

  const base64File = uint8ToBase64(pdf);

  const sdkFile = convertBase64ToFile(
    base64File,
    `Invoice-${companyName}`,
    'application/pdf',
  );
  await downloadFile(ctx, sdkFile);
  await ctx.page.evaluate((base64: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters, (c) => c.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], {type: 'application/pdf'});
    window.open(URL.createObjectURL(blob), '_blank');
  }, base64File);
  console.log('step: downloadFileStep end');
}
