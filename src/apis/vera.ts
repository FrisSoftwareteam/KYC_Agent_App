import {apiSlice} from '@/lib/redux/apislice';
import {apis} from './_apis-emum';

// Vera: the in-app chat. An agent talks to CléCheck admin and its partner.
export type TVeraType = 'admin' | 'agent' | 'partner' | 'business';

export type TVeraContact = {type: TVeraType; id: string; name: string};

export type TVeraMessage = {
  _id: string;
  from: {type: TVeraType; id: string};
  to: {type: TVeraType; id: string};
  body: string;
  createdAt: string;
};

const VeraApiFunction = apiSlice.injectEndpoints({
  endpoints: builder => ({
    veraContacts: builder.query<{code: number; data: {contacts: TVeraContact[]}}, void>({
      query: () => ({url: apis.VERA_CONTACTS, method: 'GET'}),
    }),
    veraMessages: builder.query<
      {code: number; data: {messages: TVeraMessage[]}},
      {withType: string; withId: string}
    >({
      query: ({withType, withId}) => ({
        url: `${apis.VERA_MESSAGES}?withType=${withType}&withId=${withId}`,
        method: 'GET',
      }),
    }),
    sendVera: builder.mutation<
      unknown,
      {withType: string; withId: string; body: string}
    >({
      query: body => ({url: apis.VERA_MESSAGES, method: 'POST', body}),
    }),
  }),
});

export const {useVeraContactsQuery, useVeraMessagesQuery, useSendVeraMutation} =
  VeraApiFunction;
