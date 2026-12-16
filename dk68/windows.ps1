$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
public class DKBoard {
[DllImport("kernel32.dll",CharSet=CharSet.Unicode)] public static extern SafeFileHandle CreateFile(string s,uint a,int share,IntPtr sec,int disp,int flags,IntPtr template);
[DllImport("hid.dll")] public static extern bool HidD_GetPreparsedData(SafeFileHandle h,out IntPtr p);
[DllImport("hid.dll")] public static extern int HidP_GetCaps(IntPtr p,[Out]ushort[] caps);
[DllImport("hid.dll")] public static extern bool HidD_SetFeature(SafeFileHandle h,byte[] b,int l);
[DllImport("hid.dll")] public static extern bool HidD_GetFeature(SafeFileHandle h,[In,Out]byte[] b,int l);
[DllImport("hid.dll")] public static extern bool HidD_FreePreparsedData(IntPtr p);
static SafeFileHandle Open(string path,ushort length){
 var h=CreateFile(path,0xc0000000,3,IntPtr.Zero,3,0,IntPtr.Zero);
 IntPtr p;
 if(!HidD_GetPreparsedData(h,out p))throw new Exception("Cannot open DK68; close other keyboard tools.");
 try{
  var c=new ushort[64];
  HidP_GetCaps(p,c);
  if(c[1]!=65280||c[0]!=1||c[4]!=length)throw new Exception("Unexpected HID descriptor");
 }finally{HidD_FreePreparsedData(p);}
 return h;
}
static byte[] Read(SafeFileHandle tx,SafeFileHandle rx){
 if(!HidD_SetFeature(tx,new byte[]{5,132,212,0,0,0},6))throw new Exception("DK68 read request failed");
 System.Threading.Thread.Sleep(160);
 var b=new byte[1032];b[0]=6;
 if(!HidD_GetFeature(rx,b,1032)||b[0]!=6||b[1]!=132||b[2]!=212||b[4]!=132)throw new Exception("Bad keyboard reply");
 return b;
}
public static void Run(string command,string data){
 using(var tx=Open(command,6))
 using(var rx=Open(data,1032)){
  string line; byte[] last=null;
  while((line=Console.ReadLine())!=null){
   if(line=="read"){
    last=Read(tx,rx);
    Console.WriteLine(Convert.ToBase64String(last));
   }else if(line.StartsWith("write ")&&last!=null){
    var b=Convert.FromBase64String(line.Substring(6));
    if(b.Length!=1032||BitConverter.ToString(b,0,8)!="06-04-D4-00-40-00-00-00")throw new Exception("Bad frame");
    int[] rows={147,85,164,165,166,167,168,169,170,171,172,173,174,175,163,161,156,176,152,177,178,132,133,134,157,158,159,140,141,137,160,162,3,154,153,21,27,179,39,45,51,57,63,69,81,10,16,22,28,34,40,46,52,58,64,148,35,150,149,151};
    for(int i=8;i<b.Length;i++)if(last[i]!=b[i]){
     if(i%4!=3||Array.IndexOf(rows,(i-11)/4)<0||last[i-1]!=0||last[i-2]!=0||last[i-3]!=0||b[i]<4||b[i]>82)
      throw new Exception("Refusing non-key change");
    }
    if(!HidD_SetFeature(rx,b,1032))throw new Exception("USB write failed");
    last=null;
    Console.WriteLine("ok");
   }else throw new Exception("Invalid operation");
  }
 }
}
}
"@
$items=@(Get-PnpDevice -PresentOnly -Class HIDClass | Where-Object InstanceId -Match '^HID\\VID_258A&PID_0049&MI_01&COL0[56]\\' | Sort-Object InstanceId)
if($items.Count -ne 2){throw 'Connect exactly one DK68 RGB over USB'}
$paths=foreach($device in $items){
 $ids=(Get-PnpDeviceProperty -InstanceId $device.InstanceId -KeyName DEVPKEY_Device_HardwareIds).Data
 if(!($ids -match 'VID_258A&PID_0049&REV_0112&MI_01')){throw 'Expected DK68 rev 0112'}
 '\\?\'+$device.InstanceId.Replace('\','#')+'#{4d1e55b2-f16f-11cf-88cb-001111000030}'
}
if(($items[0].InstanceId -replace 'COL05','COL06' -replace '0004$','0005') -ne $items[1].InstanceId){throw 'Mismatched HID pair'}
[DKBoard]::Run($paths[0],$paths[1])
