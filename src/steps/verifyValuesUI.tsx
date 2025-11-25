import {
  BackgroundReact as React,
  getContentComponentsProxy,
} from '@matterway/background-react';
import {Context} from '@matterway/sdk';
import {
  showUI,
  bubble,
  headerBar,
  inputField,
  group,
  navigationBar,
} from '@matterway/sdk/lib/UIv2';
import {t} from 'i18next';
import {PartnerData, ServiceFormResult} from 'shared/types';
import {isInvalidNumber} from 'shared/utils';
const {LinkCallout} = getContentComponentsProxy<typeof import('components')>();

const validateField = (
  state: Record<string, unknown>,
  key: string,
  min: number,
  max: number,
) => {
  const val = parseFloat(state[key] as string);
  return isInvalidNumber(val, min, max);
};

export async function verifyValuesUIStep(
  ctx: Context,
  partnerData: PartnerData,
) {
  console.log('step: verifyValuesUIStep start');

  const {services} = partnerData;

  const formInitialValues: {[key: string]: string} = {};

  const form: any = await showUI(
    ctx,
    bubble([
      headerBar({
        title: t('form.title', {companyName: partnerData.companyName}),
        description: t('form.description'),
      }),
      group([
        <LinkCallout text={t('form.infoText')} linkText={t('form.linkText')} />,
        ...services.map((service, index) => {
          const fieldName = `totalDays${index}`;
          return inputField({
            label: `Total Days ${service.description}`,
            name: fieldName,
            defaultValue: service.totalDays,
            type: 'number',
            invalid: async (state) => validateField(state, fieldName, 0, 365),
            validationMessage: async (state) => {
              return validateField(state, fieldName, 0, 365)
                ? `Total days for ${service.description} must be between 0 and 365.`
                : '';
            },
          });
        }),
        ...services.map((service, index) => {
          const fieldName = `discount${index}`;
          return inputField({
            label: `Discount ${service.description}`,
            name: fieldName,
            defaultValue: service.discount,
            type: 'number',
            invalid: async (state) => validateField(state, fieldName, 0, 100),
            validationMessage: async (state) => {
              return validateField(state, fieldName, 0, 100)
                ? `Discount for ${service.description} must be between 0 and 100.`
                : '';
            },
          });
        }),
      ]),
      navigationBar({buttons: [{value: 'ok', text: 'Submit'}]}),
    ]),
  );
  const data = form.state as ServiceFormResult['data'];

  if (JSON.stringify(data) !== JSON.stringify(formInitialValues)) {
    // update partnerData with the new values
    partnerData.services = services.map((service, index) => {
      const totalDays = data[`totalDays${index}`];
      const discount = data[`discount${index}`];
      const lineTotal = (
        parseFloat(totalDays) *
        parseFloat(service.dailyRate.replace(',', '.')) *
        (1 - parseFloat(discount.replace(',', '.')) / 100)
      ).toFixed(2);
      return {
        ...service,
        totalDays,
        discount,
        lineTotal,
      };
    });
    partnerData.totalDiscount = partnerData.services.reduce((acc, service) => {
      return acc + Number(service.discount.replace(',', ''));
    }, 0);
    partnerData.subTotal = partnerData.services.reduce((acc, service) => {
      return acc + Number(service.lineTotal);
    }, 0);

    partnerData.total =
      partnerData.subTotal * (1 - partnerData.totalDiscount / 100);
  }
  console.log('step: verifyValuesUIStep end');
  return partnerData;
}
