import React, {useEffect, useRef, useState} from 'react';
import {
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeft, Send} from 'lucide-react-native';
import {
  TVeraContact,
  useSendVeraMutation,
  useVeraContactsQuery,
  useVeraMessagesQuery,
} from '@/apis/vera';
import veraAvatar from '@/assets/images/vera/vera-avatar.png';

const TYPE_LABEL: Record<string, string> = {admin: 'CléCheck admin', partner: 'Partner'};

// Vera: the agent's chat with CléCheck admin and with its partner.
export function Vera() {
  const navigation = useNavigation();
  const contacts = useVeraContactsQuery();
  const [picked, setPicked] = useState<TVeraContact | null>(null);
  const [draft, setDraft] = useState('');
  const list = contacts.data?.data?.contacts || [];
  const current = picked || list[0] || null;

  const messages = useVeraMessagesQuery(
    {withType: current?.type || '', withId: current?.id || ''},
    {skip: !current, pollingInterval: 10000},
  );
  const [sendVera, sending] = useSendVeraMutation();
  const thread = messages.data?.data?.messages || [];
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    listRef.current?.scrollToEnd({animated: true});
  }, [thread.length, current?.id]);

  const onSend = async () => {
    const text = draft.trim();
    if (!text || !current) return;
    try {
      await sendVera({withType: current.type, withId: current.id, body: text}).unwrap();
      setDraft('');
      messages.refetch();
    } catch {
      // The message stays in the box so it can be sent again.
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#FFFFFF'}}>
      <StatusBar barStyle={'dark-content'} backgroundColor={'#FFFFFF'} />
      <View style={{flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12}}>
        <Pressable onPress={() => navigation.goBack()}>
          <ChevronLeft color={'#0F172A'} size={24} />
        </Pressable>
        <Image source={veraAvatar} style={{width: 40, height: 40, borderRadius: 20}} />
        <View>
          <Text style={{fontWeight: '700', fontSize: 16, color: '#0F172A'}}>Vera</Text>
          <Text style={{fontSize: 12, color: '#6B7280'}}>
            {current ? current.name || TYPE_LABEL[current.type] : 'Chat'}
          </Text>
        </View>
      </View>

      <View style={{flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 8}}>
        {list.map(c => {
          const active = current?.id === c.id && current?.type === c.type;
          return (
            <Pressable
              key={`${c.type}:${c.id}`}
              onPress={() => setPicked(c)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: active ? '#2563EB' : '#F4F6FB',
              }}>
              <Text style={{color: active ? '#FFFFFF' : '#0F172A', fontSize: 12}}>
                {TYPE_LABEL[c.type] || c.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        ref={listRef}
        style={{flex: 1, paddingHorizontal: 16}}
        data={thread}
        keyExtractor={m => m._id}
        ListEmptyComponent={
          <Text style={{color: '#6B7280', marginTop: 24, textAlign: 'center'}}>
            {current ? 'No messages yet.' : 'Vera is not available right now.'}
          </Text>
        }
        renderItem={({item}) => {
          const mine = item.from.type === 'agent';
          return (
            <View style={{alignItems: mine ? 'flex-end' : 'flex-start', marginVertical: 4}}>
              <View
                style={{
                  maxWidth: '75%',
                  padding: 10,
                  borderRadius: 12,
                  backgroundColor: mine ? '#2563EB' : '#F4F6FB',
                }}>
                <Text style={{color: mine ? '#FFFFFF' : '#0F172A', fontSize: 14}}>{item.body}</Text>
              </View>
            </View>
          );
        }}
      />

      <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: '#E6EAF2'}}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={'Write a message'}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: '#DCE3EF',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        />
        <Pressable
          onPress={onSend}
          disabled={sending.isLoading || !current}
          style={{backgroundColor: '#2563EB', padding: 10, borderRadius: 10, opacity: sending.isLoading ? 0.6 : 1}}>
          <Send color={'#FFFFFF'} size={18} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
