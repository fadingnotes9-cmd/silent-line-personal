package com.silentline.app;

import android.os.Bundle;
import android.view.WindowManager;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // FLAG_SECURE: blokir screenshot & screen recording, dan tampilkan
        // layar buram/kosong di Recent Apps — melindungi isi chat Silent Line.
        // Efek samping yang disengaja: pengguna juga TIDAK bisa screenshot
        // dari dalam aplikasi.
        getWindow().setFlags(
                WindowManager.LayoutParams.FLAG_SECURE,
                WindowManager.LayoutParams.FLAG_SECURE);
        super.onCreate(savedInstanceState);
    }
}
