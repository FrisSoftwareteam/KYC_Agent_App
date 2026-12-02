import {theme} from '@/providers/theme-provider';
import {Text, VStack, View} from '@gluestack-ui/themed';
import React from 'react';

// Credit and Loans KYC: what the business asked to be checked, its instructions under
// Others, and its guarantors. Shown on the job sheet and the visit screen.
export function CreditLoansAsked({asked}: {asked?: any}) {
  const components: Array<{key: string; label: string}> =
    asked?.components || [];
  const guarantors: any[] = asked?.guarantors || [];
  if (!components.length && !guarantors.length && !asked?.othersNote) {
    return null;
  }
  return (
    <View
      p={'$3'}
      borderRadius={'$md'}
      borderWidth={1}
      borderColor={'#C7D2FE'}
      bg={'#EEF2FF'}>
      <Text
        fontFamily={theme.fontFamily.bold}
        color={'#312E81'}
        fontSize={'$sm'}>
        What to check
      </Text>
      <Text
        mt={'$1'}
        fontFamily={theme.fontFamily.medium}
        color={'#312E81'}
        fontSize={'$sm'}>
        {components.map(c => c.label).join(' · ')}
      </Text>
      {Boolean(asked?.othersNote) && (
        <VStack mt={'$2'}>
          <Text
            fontFamily={theme.fontFamily.bold}
            color={'#312E81'}
            fontSize={'$xs'}>
            Instructions from the business
          </Text>
          <Text
            fontFamily={theme.fontFamily.regular}
            color={'#312E81'}
            fontSize={'$sm'}>
            {asked.othersNote}
          </Text>
        </VStack>
      )}
      {guarantors.map((g, i) => (
        <VStack key={i} mt={'$2'}>
          <Text
            fontFamily={theme.fontFamily.bold}
            color={'#312E81'}
            fontSize={'$xs'}>
            Guarantor {i + 1}: {g.name}
          </Text>
          <Text
            fontFamily={theme.fontFamily.regular}
            color={'#312E81'}
            fontSize={'$xs'}>
            {[g.relationship, g.phone, g.address, g.nin ? `NIN ${g.nin}` : '']
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </VStack>
      ))}
    </View>
  );
}
