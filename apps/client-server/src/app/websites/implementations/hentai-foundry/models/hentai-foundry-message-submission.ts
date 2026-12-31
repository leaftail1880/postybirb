import { DescriptionField } from '@postybirb/form-builder';
import { DescriptionType, type DescriptionValue } from '@postybirb/types';
import { BaseWebsiteOptions } from '../../../models/base-website-options';

export class HentaiFoundryMessageSubmission extends BaseWebsiteOptions {
  @DescriptionField({
    descriptionType: DescriptionType.BBCODE,
  })
  declare description: DescriptionValue;
}
