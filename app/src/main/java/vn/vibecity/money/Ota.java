package vn.vibecity.money;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.security.*;
import java.util.*;

final class Ota{
    static boolean validRepo(String r){return r!=null&&r.matches("[A-Za-z0-9_.-]{1,100}/[A-Za-z0-9_.-]{1,100}")&&!r.contains("..");}
    static class Info{String name,tag,sha,notes;long code;}
    static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    static HttpURLConnection open(String u) throws Exception {
        for(int i=0;i<8;i++){URL url=new URL(u);if(!url.getProtocol().equals("https"))throw new IOException("Redirect không phải HTTPS");
            HttpURLConnection c=(HttpURLConnection)url.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setRequestProperty("User-Agent","Money");int n=c.getResponseCode();
            if(n>=300&&n<400){String loc=c.getHeaderField("Location");c.disconnect();if(loc==null)throw new IOException("Thiếu redirect");u=new URL(url,loc).toString();continue;}
            if(n!=200){c.disconnect();throw new IOException("GitHub HTTP "+n);}return c;
        }throw new IOException("Quá nhiều redirect");
    }
    static byte[] bytes(String url,int max)throws Exception{HttpURLConnection c=open(url);try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){out.write(b,0,n);if(out.size()>max)throw new IOException("Metadata quá lớn");}return out.toByteArray();}finally{c.disconnect();}}
    static Info check(Context c,String repo)throws Exception{
        if(!validRepo(repo))throw new IOException("Repo không hợp lệ");
        JSONObject j=new JSONObject(new String(bytes("https://github.com/"+repo+"/releases/latest/download/update.json",200000),java.nio.charset.StandardCharsets.UTF_8));
        Info i=new Info();i.name=j.getString("versionName");i.tag=j.getString("tag");i.sha=j.getString("sha256").toLowerCase(Locale.ROOT);i.notes=j.optString("notes","");i.code=j.getLong("versionCode");
        if(!i.name.matches("[0-9]+\\.[0-9]+\\.[0-9]+")||!i.tag.equals("v"+i.name)||!i.sha.matches("[a-f0-9]{64}")||i.code<1||!j.optString("packageName","").equals(c.getPackageName()))throw new IOException("Metadata sai hoặc khác package");
        return i.code>code(c.getPackageManager().getPackageInfo(c.getPackageName(),0))?i:null;
    }
    static Set<String> signers(PackageInfo p)throws Exception{
        android.content.pm.Signature[] sig=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
        if(sig==null||sig.length==0)throw new IOException("Không đọc được chữ ký");
        Set<String> result=new HashSet<>();for(android.content.pm.Signature s:sig)result.add(hex(MessageDigest.getInstance("SHA-256").digest(s.toByteArray())));return result;
    }
    static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte v:b)s.append(String.format(Locale.ROOT,"%02x",v&255));return s.toString();}
    static void download(Context c,String repo,Info i)throws Exception{
        if(!validRepo(repo)||!i.tag.matches("v[0-9]+\\.[0-9]+\\.[0-9]+"))throw new IOException("Nguồn không hợp lệ");
        File tmp=new File(c.getCacheDir(),"update-stage.apk"),dest=new File(c.getCacheDir(),"Money.apk");if(dest.exists()&&!dest.delete())throw new IOException("Không xóa được cache cũ");
        HttpURLConnection con=open("https://github.com/"+repo+"/releases/download/"+i.tag+"/Money.apk");
        MessageDigest dig=MessageDigest.getInstance("SHA-256");long total=0;
        try{try(InputStream in=con.getInputStream();FileOutputStream out=new FileOutputStream(tmp)){byte[] b=new byte[32768];int n;while((n=in.read(b))!=-1){total+=n;if(total>80L*1024*1024)throw new IOException("APK quá lớn");dig.update(b,0,n);out.write(b,0,n);}}
            if(!hex(dig.digest()).equals(i.sha))throw new IOException("SHA-256 không khớp");
            PackageManager pm=c.getPackageManager();int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
            PackageInfo apk=pm.getPackageArchiveInfo(tmp.getAbsolutePath(),flags),installed=pm.getPackageInfo(c.getPackageName(),flags);
            if(apk==null||!c.getPackageName().equals(apk.packageName)||code(apk)!=i.code||i.code<=code(installed)||!i.name.equals(apk.versionName))throw new IOException("Package hoặc version không hợp lệ");
            if(!signers(apk).equals(signers(installed)))throw new IOException("Khóa ký APK khác bản đang cài");
            if(!tmp.renameTo(dest))throw new IOException("Không lưu được APK");
        }finally{con.disconnect();if(tmp.exists())tmp.delete();}
    }
    static Intent installIntent(Context c){Uri uri=Uri.parse("content://"+c.getPackageName()+".apk/Money.apk");return new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);}
}
