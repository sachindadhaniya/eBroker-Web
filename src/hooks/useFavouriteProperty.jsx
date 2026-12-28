import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useTranslation } from '@/components/context/TranslationContext';
import { addFavouritePropertyApi } from '@/api/apiRoutes';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { setRole } from '@/redux/slices/authSlice';
import { handlePackageCheck, resolveLocalizedUrl } from '@/utils/helperFunction';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import { trackEvent } from '@/utils/analytics';

const LoginModal = dynamic(() => import('@/components/modal/LoginModal'), { ssr: false });
const pending = new Set();
const saved = value => value === true || value === 1 || value === '1';

export function useFavouriteProperty(property, onFavouriteChange, removeCard) {
  const t = useTranslation();
  const router = useRouter();
  const { lang } = router.query;
  const dispatch = useDispatch();
  const loggedIn = useAuthStatus();
  const userId = useSelector(state => state.User?.data?.id);
  const isUserProperty = loggedIn && userId != null && String(property?.added_by) === String(userId);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFavourite, setFavourite] = useState(saved(property?.is_favourite));
  useEffect(() => {
    setFavourite(saved(property?.is_favourite));
  }, [property?.id, property?.is_favourite, userId]);

  const handleFavourite = async event => {
    event.preventDefault();
    event.stopPropagation();
    if (!loggedIn) return setShowLogin(true);
    const id = property?.id;
    const key = userId + ':' + id;
    if (!id || pending.has(key)) return;
    pending.add(key);
    setIsLoading(true);
    const next = !isFavourite;
    let result;
    try {
      result = await addFavouritePropertyApi({ property_id: id, type: next ? '1' : '0' });
    } catch (error) {
      toast.error(error?.message || t('somethingWentWrong'));
      return;
    } finally {
      pending.delete(key);
      setIsLoading(false);
    }
    if (result?.error !== false && result?.error !== 0) {
      toast.error(result?.message || t('somethingWentWrong'));
      return;
    }
    setFavourite(next);
    onFavouriteChange?.(id, next);
    if (result.message) toast.success(t(result.message));
    if (next) trackEvent('add_to_wishlist', { item_id: id, item_category: 'property' });
    else removeCard?.(id);
  };

  const showAgentSwitchSwal = async () => {
    return Swal.fire({
      title: t("agentSwitchSwalTitle"),
      text: t("agentSwitchSwalText"),
      icon: "warning",
      showCancelButton: true,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("yes_switch"),
      cancelButtonText: t("no"),

    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(setRole({ data: "agent" }));
        router?.push(`/agent/properties?lang=${lang}`);
        return true;
      } else {
        return false;
      }
    })
  };

  const handlePropertyClick = async (e) => {
    // FIX: Prevent default link behavior AND stop the event from bubbling further.
    e.preventDefault();
    e.stopPropagation();

    // 1. Owner checks first — before any premium gate
    if (isUserProperty && property?.role_context === "agent") {
      // User is viewing their own agent-listed property — prompt to switch role
      await showAgentSwitchSwal();
    } else if (isUserProperty) {
      // User owns this property (user role) — take them to their listing directly
      router?.push(resolveLocalizedUrl(`/my-property/${property.slug_id}`, router));
    } else if (property?.is_premium) {
      // Non-owner visiting a premium property — run package check
      handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, false, false, t, true);
    } else {
      trackEvent('select_item', {
        item_id: property?.id,
        item_list_name: 'search_results',
      });
      router.push(resolveLocalizedUrl(`/property-details/${property.slug_id}`, router));
    }
  };

  const loginModal = showLogin ? <LoginModal showLogin={showLogin} setShowLogin={setShowLogin} /> : null;
  return { isFavourite, isLoading, isUserProperty, handleFavourite, handlePropertyClick, loginModal };
}
