import { DescriptionField } from '@postybirb/form-builder';
import { DescriptionType, type DescriptionValue } from '@postybirb/types';
import { BaseWebsiteOptions } from '../../../models/base-website-options';

export class ArtconomyMessageSubmission extends BaseWebsiteOptions {
  @DescriptionField({
    descriptionType: DescriptionType.HTML,
  })
  declare description: DescriptionValue;
}
