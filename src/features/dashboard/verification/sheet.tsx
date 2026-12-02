import {theme} from '@/providers/theme-provider';
import {formatDate} from '@/utils/date-format';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  Button,
  ButtonText,
  Center,
  HStack,
  Input,
  InputField,
  Pressable,
  Text,
  VStack,
  View,
} from '@gluestack-ui/themed';
import {MapPin, Phone, X} from 'lucide-react-native';
import React, {useState} from 'react';
import {useDispatch} from 'react-redux';
import {useRejectTaskMutation} from '@/apis/verification';
import {setToast} from '@/common/component/toast/slice';
import {CreditLoansAsked} from '@/common/component/credit-loans-asked';
import {Motion} from '@legendapp/motion';
import {Easing, Linking, TouchableOpacity} from 'react-native';
import {openGoogleMap} from '@/utils';
import {CREDIT_LOANS_NOTE} from '@/common/credit-loans-note';

// The candidate's phone may be a plain string or {countryCode, number}.
const candidatePhone = (data: any): string => {
  const p = data?.candidate?.phoneNumber;
  if (!p) {
    return '';
  }
  if (typeof p === 'string') {
    return p;
  }
  return `${p.countryCode || ''}${p.number || ''}`;
};

type TSheet = {
  isOpen: boolean;
  onClose: () => void;
  handleNewVerification: () => void;
  data: any;
};

export function Sheet({isOpen, onClose, data, handleNewVerification}: TSheet) {
  const dispatch = useDispatch();
  const [rejectTask, {isLoading: rejecting}] = useRejectTaskMutation();
  const [confirmReject, setConfirmReject] = useState(false);
  const [reason, setReason] = useState('');
  const status = String(data?.status || '').toLowerCase();
  const canWork = ['accepted', 'inprogress'].includes(status);

  const close = () => {
    setConfirmReject(false);
    setReason('');
    onClose();
  };

  // "Reject and send back verification": the job goes back to the partner (and admin),
  // who give it to another agent.
  const sendBack = async () => {
    try {
      const res = await rejectTask({
        address: data?._id,
        ...(reason.trim() ? {reason: reason.trim()} : {}),
      }).unwrap();
      dispatch(
        setToast({
          title: 'Job sent back',
          description:
            res?.data || 'Your partner has been told to give it to another agent.',
          type: 'success',
        }),
      );
      close();
    } catch (error) {
      dispatch(setToast({description: error, type: 'error'}));
    }
  };

  return (
    <Motion.View
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      transition={{
        type: 'timing',
        duration: 3000,
        easing: Easing.in(Easing.ease),
      }}>
      <Actionsheet isOpen={isOpen} onClose={close} zIndex={999}>
        <ActionsheetBackdrop />
        <ActionsheetContent minHeight={'$80'} zIndex={999}>
          <View bg={'#F7F7FF'} w={'$full'} h={'$40'}>
            <Center w={'$full'} h={'auto'}>
              <Center
                h={'$full'}
                w={'85%'}
                overflow={'hidden'}
                position={'relative'}>
                <Avatar
                  bgColor={theme.colors.grey[500]}
                  size="lg"
                  borderRadius="$full">
                  <AvatarFallbackText>{`${data?.candidate?.firstName} ${
                    data?.candidate?.lastName || ''
                  }`}</AvatarFallbackText>
                  {data?.candidate?.imageUrl ? (
                    <AvatarImage
                      source={{
                        uri: data?.candidate?.imageUrl,
                      }}
                      alt="image"
                    />
                  ) : null}
                </Avatar>
                <Text
                  fontFamily={theme.fontFamily.medium}
                  color={theme.colors.grey.solid}
                  textTransform={'capitalize'}
                  fontSize={'$md'}
                  mt={'$1'}>
                  {`${data?.candidate?.firstName || 'N/A'} ${
                    data?.candidate?.lastName || 'N/A'
                  }`}
                </Text>
                <View
                  position={'absolute'}
                  right={0}
                  top={'$2'}
                  zIndex={2}
                  bg={theme.colors.primary.white}
                  borderRadius={'$full'}
                  p={'$1'}>
                  <TouchableOpacity onPress={close}>
                    <X width={20} height={20} color={theme.colors.grey.solid} />
                  </TouchableOpacity>
                </View>
              </Center>
            </Center>
          </View>
          <View w={'$full'} mt={'$4'}>
            <Center w={'$full'} h={'auto'}>
              <VStack
                space={'2xl'}
                h={'auto'}
                w={'85%'}
                overflow={'hidden'}
                position={'relative'}>
                <VStack space={'sm'}>
                  <Text
                    color={theme.colors.grey[200]}
                    fontFamily={theme.fontFamily.regular}
                    fontSize={'$xs'}>
                    Type
                  </Text>
                  <Text
                    color={theme.colors.grey.solid}
                    fontFamily={theme.fontFamily.medium}
                    fontSize={'$md'}>
                    {data?.category}
                  </Text>
                </VStack>

                {Boolean(data?.alias) && (
                  <VStack space={'sm'}>
                    <Text
                      color={theme.colors.grey[200]}
                      fontFamily={theme.fontFamily.regular}
                      fontSize={'$xs'}>
                      Alias
                    </Text>
                    <Text
                      color={theme.colors.grey.solid}
                      fontFamily={theme.fontFamily.medium}
                      fontSize={'$md'}>
                      {data?.alias}
                    </Text>
                  </VStack>
                )}

                {Boolean(data?.jobLabel) && (
                  <View bg={'#FFF7E6'} p={'$2'} borderRadius={'$sm'}>
                    <Text
                      color={'#7A4B00'}
                      fontFamily={theme.fontFamily.medium}
                      fontSize={'$sm'}>
                      {data?.jobLabel}
                    </Text>
                    <Text
                      mt={'$1'}
                      color={'#7A4B00'}
                      fontFamily={theme.fontFamily.bold}
                      fontSize={'$sm'}>
                      {CREDIT_LOANS_NOTE}
                    </Text>
                  </View>
                )}

                <CreditLoansAsked asked={data?.creditLoans} />

                <VStack space={'sm'}>
                  <Text
                    color={theme.colors.grey[200]}
                    fontFamily={theme.fontFamily.regular}
                    fontSize={'$xs'}>
                    Address
                  </Text>

                  <Text
                    color={theme.colors.grey.solid}
                    fontFamily={theme.fontFamily.medium}
                    fontSize={'$md'}>
                    {data?.formatAddress}
                  </Text>

                  <Pressable>
                    <HStack alignItems={'center'} gap={'$1'}>
                      <MapPin
                        width={14}
                        height={14}
                        color={theme.colors.status.started}
                      />
                      <TouchableOpacity
                        onPress={() => openGoogleMap(data?.googleMapUrl)}>
                        <Text
                          color={theme.colors.status.started}
                          fontSize={'$md'}
                          fontFamily={theme.fontFamily.regular}>
                          View address in map
                        </Text>
                      </TouchableOpacity>
                    </HStack>
                  </Pressable>
                </VStack>

                {Boolean(candidatePhone(data)) && (
                  <VStack space={'sm'}>
                    <Text
                      color={theme.colors.grey[200]}
                      fontFamily={theme.fontFamily.regular}
                      fontSize={'$xs'}>
                      Candidate phone
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(`tel:${candidatePhone(data)}`)
                      }>
                      <HStack alignItems={'center'} gap={'$1'}>
                        <Phone
                          width={14}
                          height={14}
                          color={theme.colors.status.started}
                        />
                        <Text
                          color={theme.colors.status.started}
                          fontSize={'$md'}
                          fontFamily={theme.fontFamily.regular}>
                          Call {candidatePhone(data)}
                        </Text>
                      </HStack>
                    </TouchableOpacity>
                  </VStack>
                )}

                <VStack space={'sm'}>
                  <Text
                    color={theme.colors.grey[200]}
                    fontFamily={theme.fontFamily.regular}
                    fontSize={'$xs'}>
                    Date
                  </Text>
                  <Text
                    color={theme.colors.grey.solid}
                    fontFamily={theme.fontFamily.medium}
                    fontSize={'$md'}>
                    {formatDate(data?.createdAt)}
                  </Text>
                </VStack>
              </VStack>

              <Center
                mt={'$5'}
                mb={'$10'}
                borderColor={theme.colors.grey[500]}
                borderTopWidth={'$1'}
                w={'$full'}>
                <VStack space={'2xl'} h={'auto'} w={'85%'} pt={'$5'}>
                  {canWork && confirmReject ? (
                    <VStack space={'md'}>
                      <Text
                        fontFamily={theme.fontFamily.medium}
                        color={theme.colors.grey.solid}
                        fontSize={'$md'}>
                        Send this job back? Your partner will be told to give it
                        to another agent.
                      </Text>
                      <Input h={'$12'}>
                        <InputField
                          placeholder={'Reason (optional)'}
                          value={reason}
                          onChangeText={setReason}
                          maxLength={500}
                        />
                      </Input>
                      <Button
                        bg={'#B42318'}
                        h={'$12'}
                        isDisabled={rejecting}
                        onPress={sendBack}>
                        <ButtonText>
                          {rejecting ? 'Sending back…' : 'Yes, send it back'}
                        </ButtonText>
                      </Button>
                      <Button
                        bg={theme.colors.primary.white}
                        borderColor={theme.colors.primary.DEFAULT}
                        borderWidth={'$1'}
                        h={'$12'}
                        onPress={() => setConfirmReject(false)}>
                        <ButtonText color={theme.colors.primary.DEFAULT}>
                          Keep the job
                        </ButtonText>
                      </Button>
                    </VStack>
                  ) : (
                    <>
                      {canWork && (
                        <Button
                          bg={theme.colors.primary.DEFAULT}
                          h={'$12'}
                          onPress={handleNewVerification}>
                          <ButtonText>
                            {status === 'accepted'
                              ? 'Accept and start verification'
                              : 'Continue verification'}
                          </ButtonText>
                        </Button>
                      )}
                      {canWork ? (
                        <Button
                          bg={theme.colors.primary.white}
                          borderColor={'#B42318'}
                          borderWidth={'$1'}
                          h={'$12'}
                          onPress={() => setConfirmReject(true)}>
                          <ButtonText color={'#B42318'}>
                            Reject and send back verification
                          </ButtonText>
                        </Button>
                      ) : (
                        <Button
                          bg={theme.colors.primary.white}
                          borderColor={theme.colors.primary.DEFAULT}
                          borderWidth={'$1'}
                          h={'$12'}
                          onPress={close}>
                          <ButtonText color={theme.colors.primary.DEFAULT}>
                            Close
                          </ButtonText>
                        </Button>
                      )}
                    </>
                  )}
                </VStack>
              </Center>
            </Center>
          </View>
        </ActionsheetContent>
      </Actionsheet>
    </Motion.View>
  );
}
