import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Lang } from '@/lib/types';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { lang: 'en' as Lang },
  reducers: {
    setLang(state, action: PayloadAction<Lang>) {
      state.lang = action.payload;
    },
  },
});

export const { setLang } = uiSlice.actions;
export default uiSlice.reducer;
