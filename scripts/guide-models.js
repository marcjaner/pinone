// Simplified package illustrations for guides without a live viewer.
// Coordinates and materials follow hardware-model.js.
function guideShape(id, { T, mesh, box, rod, print, metal, black }) {
  const white = 0xe7e7e7, dark = 0x414141, mid = 0x888888;
  const disc = (x,y,z,r,h,c) => rod(x,y,z,r,h,c,"z");
  const ring = (x,y,z,r,t,c) => mesh(new T.TorusGeometry(r,t,12,64),x,y,z,c);
  const leads = (x,y,n) => {
    for(let i=0;i<n;i++) rod(x+14*i,y,0,5,106,i%2 ? mid : black);
    box(x+7*(n-1),y+61,0,n*14+12,32,28,white);
  };
  if(id === "mg90s") {
    box(200,224,0,228,158,142,black);
    box(200,224,35,304,140,14,dark);
    for(const x of [64,336]) disc(x,224,44,10,5,metal);
    disc(155,224,86,66,34,dark);
    disc(155,224,109,24,16,metal);
    box(155,224,124,32,260,14,white);
    for(let i=-5;i<=5;i++) disc(155,224+i*22,133,5,4,black);
    print("MG90S",260,224,73,78,26);
    leads(240,352,3);
  } else if(id === "18650") {
    for(const x of [154,246]) {
      rod(x,220,0,43,286,dark);
      rod(x,76,0,38,5,white);
      rod(x,71,0,24,8,metal);
      rod(x,109,0,43.5,6,mid);
      print("+",x,144,45,22,25);
      print("18650",x,220,45,60,24);
    }
  } else if(id === "lipo") {
    box(200,190,0,184,218,40,metal);
    box(200,192,0,170,178,48,0xbcbcbc);
    box(200,288,0,182,32,50,dark);
    print("3.7 V",200,168,25,108,32,true);
    print("1000 mAh",200,216,25,138,29,true);
    leads(240,352,2);
  } else if(id === "speaker-15mm") {
    disc(200,170,0,108,45,dark);
    ring(200,170,24,99,9,metal);
    ring(200,170,27,78,12,black);
    disc(200,170,25,68,6,mid);
    disc(200,170,32,36,14,dark);
    leads(193,324,2);
  } else if(id === "xt30") {
    for(const x of [104,296]) {
      box(x,220,0,146,106,108,mid);
      box(x,220,42,158,118,20,dark);
      for(const dx of [-35,35]) {
        disc(x+dx,220,56,28,10,black);
        ring(x+dx,220,62,20,5,metal);
        if(x<200) disc(x+dx,220,78,14,40,metal);
      }
    }
  } else if(id === "jst-xh") {
    box(200,164,0,218,98,112,white);
    box(200,112,0,114,14,104,white);
    for(const x of [134,200,266]) {
      box(x,164,57,38,38,3,black);
      box(x,164,60,19,19,4,metal);
      rod(x,290,-28,13,190,x===200 ? mid : dark);
    }
  } else if(id === "rocker") {
    box(200,220,0,152,240,98,black);
    box(200,220,44,174,258,26,dark);
    box(200,220,65,136,208,38,black).rotation.x = -0.22;
    ring(200,164,98,15,2,white);
    box(200,270,74,5,32,3,white);
  } else if(id === "mini-breadboard") {
    box(200,220,0,382,274,46,white);
    box(200,220,24,382,25,2,metal);
    for(let i=0;i<17;i++) for(let j=0;j<10;j++)
      box(32+i*21,108+j*21+(j>=5?35:0),24,10,10,2,dark);
  } else {
    box(200,220,0,240,300,12,dark);
    for(const x of [98,302]) for(const y of [90,350]) {
      disc(x,y,7,12,3,metal);
      disc(x,y,10,7,3,black);
    }
    const pins = {mpu6050:8, ttp223:3, inmp441:6, max98357a:7, vl53l0x:6}[id] || 8;
    for(let i=0;i<pins;i++) {
      const x = 200+(i-(pins-1)/2)*22;
      disc(x,346,8,9,4,metal);
      disc(x,346,11,5,3,black);
    }
    if(id === "esp32-s3-cam") {
      box(200,154,14,148,104,18,metal);
      print("ESP32-S3",200,139,25,122,25,true);
      box(200,250,28,118,116,44,black);
      disc(200,250,65,49,36,dark);
      ring(200,250,84,38,4,metal);
      disc(200,250,84,29,8,black);
    } else if(id === "lu9685") {
      for(let i=0;i<16;i++) for(let j=0;j<3;j++)
        box(109+j*17,110+i*14,22,8,8,34,metal);
      box(221,210,14,74,90,16,black);
      box(247,124,24,76,53,36,mid);
      print("LU9685",222,210,24,69,18);
    } else if(id === "xl4015") {
      for(const y of [120,296]) for(const x of [170,230]) {
        box(x,y,28,60,50,44,mid);
        disc(x,y,52,16,6,metal);
        box(x,y,56,24,4,2,black);
      }
      disc(150,207,30,46,48,black);
      print("470",150,207,56,62,30);
      box(250,203,24,70,62,36,mid);
      disc(263,194,44,14,8,metal);
    } else {
      print(id.toUpperCase(),200,122,8,175,29);
      if(id === "ttp223") {
        disc(200,220,8,72,4,metal);
        ring(200,220,11,84,4,metal);
      } else if(id === "inmp441") {
        disc(200,220,15,58,18,metal);
        disc(200,220,26,10,4,black);
      } else {
        for(let i=0;i<6;i++) box(200,180+i*14,10,124,7,6,metal);
        box(200,216,18,94,100,20,black);
        if(id === "vl53l0x") for(const y of [192,236]) disc(200,y,30,16,5,mid);
        else disc(168,185,29,6,2,mid);
        for(let i=0;i<4;i++) box(137+42*i,292,12,24,14,12,metal);
      }
    }
  }
}
